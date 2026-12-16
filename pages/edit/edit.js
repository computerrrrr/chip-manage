const store = require('../../utils/store.js')
const { STAGES } = require('../../utils/constants.js')

Page({
  data: {
    id: null,
    project: {},
    stages: STAGES,
    stageIndex: 0
  },

  onLoad(options) {
    if (options.id) {
      const project = store.getProjectById(options.id)
      if (project) {
        const stageIndex = STAGES.findIndex(s => s.value === project.currentStage)
        this.setData({
          id: options.id,
          project,
          stageIndex: stageIndex !== -1 ? stageIndex : 0
        })
      }
    } else {
      // 新增默认 S1
      this.setData({
        project: { currentStage: 'S1' },
        stageIndex: 0
      })
    }
  },

  onStageChange(e) {
    const index = e.detail.value
    this.setData({
      stageIndex: index,
      'project.currentStage': this.data.stages[index].value
    })
  },

  onSubmit(e) {
    const formData = e.detail.value
    // 去除 picker 的冗余字段
    delete formData.currentStagePicker
    
    // 验证型号和代号至少填一个
    if (!formData.model && !formData.code) {
      wx.showToast({ title: '型号、代号至少填一个', icon: 'none' })
      return
    }

    if (this.data.id) {
      // 更新
      store.updateProject(this.data.id, formData)
      wx.showToast({ title: '更新成功', icon: 'success' })
    } else {
      // 新增
      store.addProject(formData)
      wx.showToast({ title: '新增成功', icon: 'success' })
    }

    setTimeout(() => wx.navigateBack(), 1000)
  }
})
