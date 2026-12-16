const { STAGES } = require('./constants.js')

const STORAGE_KEY = 'chip_projects'

// 初始化数据
function initData() {
  const projects = wx.getStorageSync(STORAGE_KEY)
  if (!projects) {
    const sampleData = [
      {
        id: 'proj_demo_1',
        model: 'X100',
        code: 'Eagle',
        waferName: 'W-2023-01',
        dieSize: '3.2 × 2.8 mm',
        packageType: 'QFN',
        pmConfig: '2P4M',
        interconnect: 'RDL',
        bonding: '打线',
        competitorModel: 'Y200',
        competitorVendor: 'Vendor A',
        sellingPoints: '低功耗，高性能',
        currentStage: 'S3',
        remark: '示例数据，可删除',
        createdAt: '2023-10-01',
        updatedAt: '2023-10-25'
      },
      {
        id: 'proj_demo_2',
        model: 'Z200',
        code: 'Tiger',
        waferName: 'W-2023-02',
        dieSize: '2.0 × 2.0 mm',
        packageType: 'BGA',
        pmConfig: '1P3M',
        interconnect: '厚顶铝',
        bonding: '支架',
        competitorModel: 'A300',
        competitorVendor: 'Vendor B',
        sellingPoints: '高性价比',
        currentStage: 'S7',
        remark: '示例数据，可删除',
        createdAt: '2023-09-15',
        updatedAt: '2023-10-20'
      }
    ]
    wx.setStorageSync(STORAGE_KEY, sampleData)
  }
}

// 获取所有项目
function getProjects() {
  return wx.getStorageSync(STORAGE_KEY) || []
}

// 获取单个项目
function getProjectById(id) {
  const projects = getProjects()
  return projects.find(p => p.id === id)
}

// 新增项目
function addProject(project) {
  const projects = getProjects()
  const now = new Date().toISOString().slice(0, 10)
  const newProject = {
    ...project,
    id: 'proj_' + Date.now(),
    createdAt: now,
    updatedAt: now
  }
  projects.push(newProject)
  wx.setStorageSync(STORAGE_KEY, projects)
  return newProject
}

// 更新项目
function updateProject(id, updatedData) {
  const projects = getProjects()
  const index = projects.findIndex(p => p.id === id)
  if (index !== -1) {
    const now = new Date().toISOString().slice(0, 10)
    projects[index] = {
      ...projects[index],
      ...updatedData,
      updatedAt: now
    }
    wx.setStorageSync(STORAGE_KEY, projects)
    return projects[index]
  }
  return null
}

// 删除项目
function deleteProject(id) {
  let projects = getProjects()
  projects = projects.filter(p => p.id !== id)
  wx.setStorageSync(STORAGE_KEY, projects)
}

module.exports = {
  initData,
  getProjects,
  getProjectById,
  addProject,
  updateProject,
  deleteProject
}
