const store = require('../../utils/store.js')
const { STAGES } = require('../../utils/constants.js')

Page({
  data: {
    totalProjects: 0,
    stageStats: [],
    recentProjects: []
  },

  onShow() {
    this.loadData()
  },

  loadData() {
    const projects = store.getProjects()
    // 统计各阶段数量
    const stats = STAGES.map(stage => ({
      value: stage.value,
      count: projects.filter(p => p.currentStage === stage.value).length
    }))
    
    // 获取最近更新的5个项目
    const sorted = [...projects].sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
    
    this.setData({
      totalProjects: projects.length,
      stageStats: stats,
      recentProjects: sorted.slice(0, 5)
    })
  },

  goDetail(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({
      url: `/pages/detail/detail?id=${id}`
    })
  }
})

