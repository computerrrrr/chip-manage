const store = require('../../utils/store.js')
const { STAGE_STATUS } = require('../../utils/constants.js')

Page({
  data: {
    projectId: '',
    stageCode: '',
    stage: {},
    statusOptions: STAGE_STATUS,
    statusIndex: 0
  },

  onLoad(options) {
    const { projectId, stageCode } = options
    const project = store.getProjectById(projectId)
    if (project) {
      const stage = project.stages.find(s => s.stageCode === stageCode)
      if (stage) {
        const statusIndex = STAGE_STATUS.findIndex(s => s.value === stage.status)
        this.setData({
          projectId,
          stageCode,
          stage,
          statusIndex: statusIndex !== -1 ? statusIndex : 0
        })
      }
    }
  },

  onDateChange(e) {
    const field = e.currentTarget.dataset.field
    this.setData({
      [`stage.${field}`]: e.detail.value
    })
  },

  onStatusChange(e) {
    const index = e.detail.value
    this.setData({
      statusIndex: index,
      'stage.status': this.data.statusOptions[index].value
    })
  },

  onSave() {
    const { projectId, stageCode, stage } = this.data
    const updatedProject = store.updateStage(projectId, stageCode, stage)
    if (updatedProject) {
      wx.showToast({ title: '保存成功', icon: 'success' })
      setTimeout(() => wx.navigateBack(), 1000)
    } else {
      wx.showToast({ title: '保存失败', icon: 'error' })
    }
  }
})
