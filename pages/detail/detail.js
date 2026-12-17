const store = require('../../utils/store.js')
const { STAGES } = require('../../utils/constants.js')

Page({
  data: {
    project: {},
    stages: STAGES, // 新增：将阶段枚举数据传入 data 供 wxml 循环使用
    showRevertModal: false // 新增：控制弹窗显隐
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
      
      const statusMap = {
        '未开始': 'not-started',
        '进行中': 'in-progress',
        '已完成': 'completed',
        '阻塞': 'blocked',
        '已跳过': 'skipped'
      }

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
    } else {
      wx.showToast({ title: '项目不存在', icon: 'error' })
      setTimeout(() => wx.navigateBack(), 1500)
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

  onAdvance() {
    wx.showModal({
      title: '确认推进',
      content: '将当前阶段标记为已完成，并开启下一阶段？',
      success: (res) => {
        if (res.confirm) {
          const updated = store.advanceStage(this.data.id)
          if (updated) {
            wx.showToast({ title: '已推进', icon: 'success' })
            this.loadData()
          }
        }
      }
    })
  },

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
