const store = require('../../utils/store.js')
const { STAGES } = require('../../utils/constants.js')

// 枚举定义
const DELIVERABLE_TYPES = ['竞品样品', '竞品测试硬件', 'AE 验证硬件', 'TE 测试硬件', '软件/固件', 'ESD 测试', '封装可靠性测试', '其他资料']
const DELIVERABLE_STATUS = ['未开始', '进行中', '已交付', '阻塞', '已取消']
const TODO_PRIORITY = ['高', '中', '低']
const TODO_STATUS = ['待办', '进行中', '已完成', '搁置']

const statusMap = {
  '未开始': 'not-started',
  '进行中': 'in-progress',
  '已完成': 'completed',
  '阻塞': 'blocked',
  '已跳过': 'skipped',
  '已交付': 'delivered', 
  '已取消': 'cancelled', 
  '待办': 'todo', 
  '搁置': 'shelved'
}

Page({
  data: {
    project: {},
    stages: STAGES, // 新增：将阶段枚举数据传入 data 供 wxml 循环使用
    showRevertModal: false, // 新增：控制弹窗显隐
    deliverables: [],
    todos: [],
    deliverableStatusOptions: DELIVERABLE_STATUS.map(s => ({value: s})),
    todoStatusOptions: TODO_STATUS.map(s => ({value: s}))
  },

  onLoad(options) {
    this.setData({ id: options.id })
  },

  onShow() {
    this.loadData()
  },

  loadData() {
    let project = store.getProjectById(this.data.id)
    if (project) {
      const today = new Date()
      today.setHours(0, 0, 0, 0)

      project.stages.forEach(stage => {
        stage.statusClass = statusMap[stage.status] || 'not-started';

        if (stage.planFinish && stage.status !== '已完成' && stage.status !== '已跳过') {
          const planDate = new Date(stage.planFinish)
          planDate.setHours(0, 0, 0, 0)
          const diff = Math.floor((planDate - today) / (1000 * 60 * 60 * 24))
          stage.daysDiff = diff
        }
      })
      
      this.setData({ project })
      // 加载准备项和待办
      this.loadDeliverables()
      this.loadTodos()
    } else {
      wx.showToast({ title: '项目不存在', icon: 'error' })
      setTimeout(() => wx.navigateBack(), 1500)
    }
  },

  loadDeliverables() {
    const list = store.getDeliverables(this.data.id)
    const today = new Date(); today.setHours(0, 0, 0, 0)
    list.forEach(item => {
      item.statusClass = statusMap[item.status] || 'not-started'
      if (item.planFinish && item.status !== '已交付' && item.status !== '已取消') {
        const dueDate = new Date(item.planFinish); dueDate.setHours(0, 0, 0, 0)
        item.isOverdue = dueDate < today
      } else {
        item.isOverdue = false
      }
    })
    this.setData({ deliverables: list })
  },

  loadTodos() {
    const list = store.getTodos(this.data.id)
    const today = new Date(); today.setHours(0, 0, 0, 0)
    list.forEach(item => {
      item.statusClass = statusMap[item.status] || 'todo'
      item.priorityClass = item.priority === '高' ? 'high' : (item.priority === '中' ? 'medium' : 'low')
      if (item.dueDate && item.status !== '已完成' && item.status !== '搁置') {
        const dueDate = new Date(item.dueDate); dueDate.setHours(0, 0, 0, 0)
        item.isOverdue = dueDate < today
      } else {
        item.isOverdue = false
      }
    })
    this.setData({ todos: list })
  },

  // --- 准备项操作 ---
  goAddDeliverable() {
    wx.navigateTo({ url: `/pages/item-edit/item-edit?type=deliverable&projectId=${this.data.id}` })
  },
  goEditDeliverable(e) {
    wx.navigateTo({ url: `/pages/item-edit/item-edit?type=deliverable&projectId=${this.data.id}&id=${e.currentTarget.dataset.id}` })
  },
  onDeliverableStatusChange(e) {
    const id = e.currentTarget.dataset.id
    const status = this.data.deliverableStatusOptions[e.detail.value].value
    const item = this.data.deliverables.find(d => d.id === id)
    if (item) {
      item.status = status
      store.saveDeliverable(item)
      this.loadDeliverables()
    }
  },
  onDeleteDeliverable(e) {
    const id = e.currentTarget.dataset.id
    wx.showModal({
      title: '确认删除', content: '删除该准备项？',
      success: res => {
        if (res.confirm) { store.deleteDeliverable(id); this.loadDeliverables() }
      }
    })
  },

  // --- 待办操作 ---
  goAddTodo() {
    wx.navigateTo({ url: `/pages/item-edit/item-edit?type=todo&projectId=${this.data.id}` })
  },
  goEditTodo(e) {
    wx.navigateTo({ url: `/pages/item-edit/item-edit?type=todo&projectId=${this.data.id}&id=${e.currentTarget.dataset.id}` })
  },
  onTodoStatusChange(e) {
    const id = e.currentTarget.dataset.id
    const status = this.data.todoStatusOptions[e.detail.value].value
    const item = this.data.todos.find(t => t.id === id)
    if (item) {
      item.status = status
      store.saveTodo(item)
      this.loadTodos()
    }
  },
  onDeleteTodo(e) {
    const id = e.currentTarget.dataset.id
    wx.showModal({
      title: '确认删除', content: '删除该待办？',
      success: res => {
        if (res.confirm) { store.deleteTodo(id); this.loadTodos() }
      }
    })
  },

  // --- 阶段推进校验 ---
  onAdvance() {
    const currentStage = this.data.project.currentStage
    const uncompleted = store.checkDeliverablesBeforeAdvance(this.data.id, currentStage)
    
    if (uncompleted.length > 0) {
      const names = uncompleted.map(d => d.name).join('、')
      wx.showModal({
        title: '存在未交付准备项',
        content: `当前阶段有以下准备项未交付：${names}。是否仍要强制推进？`,
        confirmText: '强制推进',
        cancelText: '取消',
        success: res => {
          if (res.confirm) this.doAdvance()
        }
      })
    } else {
      this.doAdvance()
    }
  },
  doAdvance() {
    const updated = store.advanceStage(this.data.id)
    if (updated) {
      wx.showToast({ title: '已推进', icon: 'success' })
      this.loadData()
    }
  },

  goEdit() {
    wx.navigateTo({ url: `/pages/edit/edit?id=${this.data.id}` })
  },

  onEditStage(e) {
    const code = e.currentTarget.dataset.code
    wx.navigateTo({
      url: `/pages/stage-edit/stage-edit?projectId=${this.data.id}&stageCode=${code}`
    })
  },

  // onAdvance() {
  //   wx.showModal({
  //     title: '确认推进',
  //     content: '将当前阶段标记为已完成，并开启下一阶段？',
  //     success: (res) => {
  //       if (res.confirm) {
  //         const updated = store.advanceStage(this.data.id)
  //         if (updated) {
  //           wx.showToast({ title: '已推进', icon: 'success' })
  //           this.loadData()
  //         }
  //       }
  //     }
  //   })
  // },

  // onRevert() {
  //   const stages = STAGES.map(s => s.value) // S1-S12
  //   const currentStage = this.data.project.currentStage

  //   wx.showActionSheet({
  //     itemList: stages,
  //     success: (res) => {
  //       const targetStageCode = stages[res.tapIndex]
        
  //       if (targetStageCode === currentStage) {
  //         wx.showToast({ title: '目标阶段与当前阶段相同，无需回退', icon: 'none' })
  //         return
  //       }

  //       wx.showModal({
  //         title: `回退至 ${targetStageCode}`,
  //         editable: true,
  //         placeholderText: '请输入改版/回退原因',
  //         success: (modalRes) => {
  //           if (modalRes.confirm && modalRes.content) {
  //             const updated = store.revertStage(this.data.id, targetStageCode, modalRes.content)
  //             if (updated) {
  //               wx.showToast({ title: '已回退', icon: 'success' })
  //               this.loadData()
  //             } else {
  //               wx.showToast({ title: '回退失败', icon: 'none' })
  //             }
  //           } else if (modalRes.confirm) {
  //             wx.showToast({ title: '请填写原因', icon: 'none' })
  //           }
  //         }
  //       })
  //     },
  //     fail: (err) => {
  //       // 用户点击取消时也会触发 fail，这是正常行为，不需要报错
  //       if (err.errMsg !== 'showActionSheet:fail cancel') {
  //         console.error('显示ActionSheet失败', err)
  //       }
  //     }
  //   })
  // },

  // 点击“回退改版”按钮，打开弹窗
  onRevert() {
    this.setData({ showRevertModal: true })
  },

  // 关闭弹窗
  closeRevertModal() {
    this.setData({ showRevertModal: false })
  },

  // 阻止冒泡（点击弹窗内部时不关闭）
  stopPropagation() {},

  // 在弹窗中选择目标阶段
  selectRevertStage(e) {
    const targetStageCode = e.currentTarget.dataset.code
    const currentStage = this.data.project.currentStage

    if (targetStageCode === currentStage) {
      wx.showToast({ title: '目标阶段与当前阶段相同，无需回退', icon: 'none' })
      return
    }

    // 先关闭阶段选择弹窗
    this.setData({ showRevertModal: false })

    // 再弹出输入原因的对话框
    wx.showModal({
      title: `回退至 ${targetStageCode}`,
      editable: true,
      placeholderText: '请输入改版/回退原因',
      success: (modalRes) => {
        if (modalRes.confirm && modalRes.content) {
          const updated = store.revertStage(this.data.id, targetStageCode, modalRes.content)
          if (updated) {
            wx.showToast({ title: '已回退', icon: 'success' })
            this.loadData()
          } else {
            wx.showToast({ title: '回退失败', icon: 'none' })
          }
        } else if (modalRes.confirm) {
          wx.showToast({ title: '请填写原因', icon: 'none' })
        }
      }
    })
  },

  onDelete() {
    wx.showModal({
      title: '确认删除',
      content: '删除后不可恢复，确定要删除该项目档案吗？',
      success: (res) => {
        if (res.confirm) {
          store.deleteProject(this.data.id)
          wx.showToast({ title: '删除成功', icon: 'success' })
          setTimeout(() => wx.navigateBack(), 1500)
        }
      }
    })
  }
})
