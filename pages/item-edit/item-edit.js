const store = require('../../utils/store.js')
const { STAGES } = require('../../utils/constants.js')

const DELIVERABLE_TYPES = ['竞品样品', '竞品测试硬件', 'AE 验证硬件', 'TE 测试硬件', '软件/固件', 'ESD 测试', '封装可靠性测试', '其他资料']
const DELIVERABLE_STATUS = ['未开始', '进行中', '已交付', '阻塞', '已取消']
const TODO_PRIORITY = ['高', '中', '低']
const TODO_STATUS = ['待办', '进行中', '已完成', '搁置']

Page({
  data: {
    isDeliverable: true,
    projectId: '',
    itemId: '',
    stages: STAGES,
    stageIndex: 0,
    typeOptions: DELIVERABLE_TYPES,
    typeIndex: 0,
    statusOptions: [],
    statusIndex: 0,
    priorityOptions: TODO_PRIORITY,
    priorityIndex: 1,
    formData: {}
  },

  onLoad(options) {
    const isDeliverable = options.type === 'deliverable'
    const statusOptions = isDeliverable ? DELIVERABLE_STATUS : TODO_STATUS
    
    // 初始化默认数据
    let formData = {
      projectId: options.projectId,
      stageCode: STAGES[0].value,
      status: statusOptions[0],
      name: '',       
      type: DELIVERABLE_TYPES[0], 
      dept: '',       
      owner: '',      
      planFinish: '', 
      dueDate: '',    
      title: '',      
      priority: TODO_PRIORITY[1], 
      source: '',     
      remark: '',     
      dependency: '', 
      externalParty: '', 
      standardDays: ''   
    }

    // 如果是编辑模式，则用已有数据覆盖默认值
    if (options.id) {
      const list = isDeliverable ? store.getDeliverables(options.projectId) : store.getTodos(options.projectId)
      const item = list.find(i => i.id === options.id)
      if (item) formData = { ...formData, ...item }
    }

    const stageIndex = STAGES.findIndex(s => s.value === formData.stageCode)
    const typeIndex = isDeliverable ? DELIVERABLE_TYPES.indexOf(formData.type) : 0
    const statusIndex = statusOptions.indexOf(formData.status)
    const priorityIndex = TODO_PRIORITY.indexOf(formData.priority)

    this.setData({
      isDeliverable,
      projectId: options.projectId,
      itemId: options.id || '',
      formData,
      stageIndex: stageIndex !== -1 ? stageIndex : 0,
      typeIndex: typeIndex !== -1 ? typeIndex : 0,
      statusOptions,
      statusIndex: statusIndex !== -1 ? statusIndex : 0,
      priorityIndex: priorityIndex !== -1 ? priorityIndex : 1
    })
  },

  // 通用的输入框/文本域赋值方法
  onInputChange(e) {
    const field = e.currentTarget.dataset.field
    this.setData({
      [`formData.${field}`]: e.detail.value
    })
  },

  onStageChange(e) {
    this.setData({ 'formData.stageCode': STAGES[e.detail.value].value, stageIndex: e.detail.value })
  },
  onTypeChange(e) {
    this.setData({ 'formData.type': DELIVERABLE_TYPES[e.detail.value], typeIndex: e.detail.value })
  },
  onStatusChange(e) {
    this.setData({ 'formData.status': this.data.statusOptions[e.detail.value], statusIndex: e.detail.value })
  },
  onPriorityChange(e) {
    this.setData({ 'formData.priority': TODO_PRIORITY[e.detail.value], priorityIndex: e.detail.value })
  },
  onDateChange(e) {
    const field = this.data.isDeliverable ? 'planFinish' : 'dueDate'
    this.setData({ [`formData.${field}`]: e.detail.value })
  },

  onSave() {
    const { isDeliverable, formData } = this.data
    if (isDeliverable) {
      if (!formData.name) { 
        wx.showToast({ title: '请输入名称', icon: 'none' }); 
        return 
      }
      store.saveDeliverable(formData)
    } else {
      // 待办事项的名称也存放在 name 字段中，保持一致
      if (!formData.name) { 
        wx.showToast({ title: '请输入描述', icon: 'none' }); 
        return 
      }
      // 兼容处理：将 name 赋值给 title 以适配存储结构
      formData.title = formData.name
      store.saveTodo(formData)
    }
    wx.showToast({ title: '保存成功', icon: 'success' })
    setTimeout(() => wx.navigateBack(), 1000)
  }
})
