const store = require('../../utils/store.js')

Page({
  data: {
    project: {}
  },

  onLoad(options) {
    this.setData({
      id: options.id
    })
  },

  onShow() {
    const project = store.getProjectById(this.data.id)
    if (project) {
      this.setData({ project })
    } else {
      wx.showToast({ title: '项目不存在', icon: 'error' })
      setTimeout(() => wx.navigateBack(), 1500)
    }
  },

  goEdit() {
    wx.navigateTo({
      url: `/pages/edit/edit?id=${this.data.id}`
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
