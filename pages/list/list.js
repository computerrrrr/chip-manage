const store = require('../../utils/store.js')
const { STAGES } = require('../../utils/constants.js')

Page({
  data: {
    projects: [],
    filteredProjects: [],
    stages: STAGES,
    currentFilter: 'all',
    keyword: ''
  },

  onShow() {
    this.setData({
      projects: store.getProjects()
    })
    this.applyFilters()
  },

  onSearch(e) {
    this.setData({ keyword: e.detail.value })
    this.applyFilters()
  },

  onFilter(e) {
    this.setData({ currentFilter: e.currentTarget.dataset.stage })
    this.applyFilters()
  },

  applyFilters() {
    const { projects, currentFilter, keyword } = this.data
    let result = projects

    // 阶段筛选
    if (currentFilter !== 'all') {
      result = result.filter(p => p.currentStage === currentFilter)
    }

    // 关键词搜索
    if (keyword) {
      const kw = keyword.toLowerCase()
      result = result.filter(p => 
        (p.model && p.model.toLowerCase().includes(kw)) ||
        (p.code && p.code.toLowerCase().includes(kw)) ||
        (p.waferName && p.waferName.toLowerCase().includes(kw)) ||
        (p.competitorModel && p.competitorModel.toLowerCase().includes(kw))
      )
    }

    // 按更新时间倒序
    result.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))

    this.setData({ filteredProjects: result })
  },

  goDetail(e) {
    wx.navigateTo({
      url: `/pages/detail/detail?id=${e.currentTarget.dataset.id}`
    })
  },

  goAdd() {
    wx.navigateTo({
      url: `/pages/edit/edit`
    })
  }
})
