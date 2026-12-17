const { STAGES } = require('./constants.js')

const STORAGE_KEY = 'chip_projects'

// --- M3 准备项与待办 ---
const DELIVERABLES_KEY = 'chip_deliverables'
const TODOS_KEY = 'chip_todos'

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
        updatedAt: '2023-10-25',
        stages: initStagesSkeleton('S3'),
        revisions: []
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
        updatedAt: '2023-10-20',
        stages: initStagesSkeleton('S7'),
        revisions: []
      }
    ]
    wx.setStorageSync(STORAGE_KEY, sampleData)
  }else {
    // 兼容已有项目：补充缺失的 stages 和 revisions
    let needsUpdate = false
    projects.forEach(p => {
      if (!p.stages || p.stages.length === 0) {
        p.stages = initStagesSkeleton(p.currentStage || 'S1')
        needsUpdate = true
      }
      if (!p.revisions) {
        p.revisions = []
        needsUpdate = true
      }
    })
    if (needsUpdate) wx.setStorageSync(STORAGE_KEY, projects)
  }
}

// 生成12阶段骨架
function initStagesSkeleton(currentStageCode) {
  return STAGES.map(s => {
    const status = s.value === currentStageCode ? '进行中' : '未开始'
    return {
      stageCode: s.value,
      stageName: s.label,
      dept: '',
      owner: '',
      planStart: '',
      planFinish: '',
      actualStart: status === '进行中' ? new Date().toISOString().slice(0, 10) : '',
      actualFinish: '',
      status: status,
      prerequisite: '',
      remark: ''
    }
  })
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

// 更新单个阶段信息
function updateStage(projectId, stageCode, stageData) {
  const projects = getProjects()
  const index = projects.findIndex(p => p.id === projectId)
  if (index !== -1) {
    const stageIndex = projects[index].stages.findIndex(s => s.stageCode === stageCode)
    if (stageIndex !== -1) {
      projects[index].stages[stageIndex] = { ...projects[index].stages[stageIndex], ...stageData }
      projects[index].updatedAt = new Date().toISOString().slice(0, 10)
      wx.setStorageSync(STORAGE_KEY, projects)
      return projects[index]
    }
  }
  return null
}

// 推进下一阶段
function advanceStage(projectId) {
  const projects = getProjects()
  const index = projects.findIndex(p => p.id === projectId)
  if (index === -1) return null

  const project = projects[index]
  const currentStageCode = project.currentStage
  const currentStageIndex = project.stages.findIndex(s => s.stageCode === currentStageCode)
  
  if (currentStageIndex === -1 || currentStageIndex === project.stages.length - 1) return project

  const today = new Date().toISOString().slice(0, 10)
  
  // 当前阶段完成
  project.stages[currentStageIndex].status = '已完成'
  project.stages[currentStageIndex].actualFinish = today
  
  // 下一阶段进行中
  const nextStage = project.stages[currentStageIndex + 1]
  nextStage.status = '进行中'
  nextStage.actualStart = today
  
  // 更新项目当前阶段
  project.currentStage = nextStage.stageCode
  project.updatedAt = today

  wx.setStorageSync(STORAGE_KEY, projects)
  return project
}

// 回退改版
function revertStage(projectId, targetStageCode, reason) {
  const projects = getProjects()
  const index = projects.findIndex(p => p.id === projectId)
  if (index === -1) return null

  const project = projects[index]
  const fromStageCode = project.currentStage
  if (fromStageCode === targetStageCode) return project

  const targetIndex = project.stages.findIndex(s => s.stageCode === targetStageCode)
  const fromIndex = project.stages.findIndex(s => s.stageCode === fromStageCode)

  if (targetIndex === -1 || fromIndex === -1) return project

  const today = new Date().toISOString().slice(0, 10)

  // 目标阶段及之后的阶段重置
  for (let i = targetIndex; i <= fromIndex; i++) {
    if (i === targetIndex) {
      project.stages[i].status = '进行中'
      project.stages[i].actualStart = today
      project.stages[i].actualFinish = ''
    } else {
      project.stages[i].status = '未开始'
      project.stages[i].actualStart = ''
      project.stages[i].actualFinish = ''
    }
  }

  // 记录改版
  project.revisions.unshift({
    id: 'rev_' + Date.now(),
    time: today,
    fromStageCode: fromStageCode,
    toStageCode: targetStageCode,
    reason: reason
  })

  project.currentStage = targetStageCode
  project.updatedAt = today

  wx.setStorageSync(STORAGE_KEY, projects)
  return project
}

// 获取准备项列表
function getDeliverables(projectId, stageCode) {
  const list = wx.getStorageSync(DELIVERABLES_KEY) || []
  return list.filter(item => {
    if (item.projectId !== projectId) return false
    if (stageCode && item.stageCode !== stageCode) return false
    return true
  })
}

// 新增/更新准备项
function saveDeliverable(data) {
  const list = wx.getStorageSync(DELIVERABLES_KEY) || []
  if (data.id) {
    const index = list.findIndex(item => item.id === data.id)
    if (index !== -1) list[index] = data
  } else {
    data.id = 'del_' + Date.now()
    list.push(data)
  }
  wx.setStorageSync(DELIVERABLES_KEY, list)
}

// 删除准备项
function deleteDeliverable(id) {
  let list = wx.getStorageSync(DELIVERABLES_KEY) || []
  list = list.filter(item => item.id !== id)
  wx.setStorageSync(DELIVERABLES_KEY, list)
}

// 获取待办列表
function getTodos(projectId, stageCode) {
  const list = wx.getStorageSync(TODOS_KEY) || []
  return list.filter(item => {
    if (item.projectId !== projectId) return false
    if (stageCode && item.stageCode !== stageCode) return false
    return true
  })
}

// 新增/更新待办
function saveTodo(data) {
  const list = wx.getStorageSync(TODOS_KEY) || []
  if (data.id) {
    const index = list.findIndex(item => item.id === data.id)
    if (index !== -1) list[index] = data
  } else {
    data.id = 'todo_' + Date.now()
    list.push(data)
  }
  wx.setStorageSync(TODOS_KEY, list)
}

// 删除待办
function deleteTodo(id) {
  let list = wx.getStorageSync(TODOS_KEY) || []
  list = list.filter(item => item.id !== id)
  wx.setStorageSync(TODOS_KEY, list)
}

// 检查阶段推进时的未交付准备项
function checkDeliverablesBeforeAdvance(projectId, stageCode) {
  const list = getDeliverables(projectId, stageCode)
  return list.filter(item => item.status !== '已交付' && item.status !== '已取消')
}


module.exports = {
  initData,
  getProjects,
  getProjectById,
  addProject,
  updateProject,
  deleteProject,
  updateStage,
  advanceStage,
  revertStage,
  getDeliverables,
  saveDeliverable,
  deleteDeliverable,
  getTodos,
  saveTodo,
  deleteTodo,
  checkDeliverablesBeforeAdvance
}
