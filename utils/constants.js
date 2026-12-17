// 阶段枚举
const STAGES = [
  { value: 'S1', label: 'S1 市场调研与竞品研究' },
  { value: 'S2', label: 'S2 需求定义' },
  { value: 'S3', label: 'S3 研发设计' },
  { value: 'S4', label: 'S4 版图设计' },
  { value: 'S5', label: 'S5 流片' },
  { value: 'S6', label: 'S6 CP 测试' },
  { value: 'S7', label: 'S7 封装' },
  { value: 'S8', label: 'S8 工程样品回片' },
  { value: 'S9', label: 'S9 AE 测试验证' },
  { value: 'S10', label: 'S10 TE 测试开发' },
  { value: 'S11', label: 'S11 客户送样' },
  { value: 'S12', label: 'S12 量产' }
];

// 阶段状态枚举
const STAGE_STATUS = [
  { value: '未开始', label: '未开始' },
  { value: '进行中', label: '进行中' },
  { value: '已完成', label: '已完成' },
  { value: '阻塞', label: '阻塞' },
  { value: '已跳过', label: '已跳过' }
];

module.exports = {
  STAGES,
  STAGE_STATUS
}
