const PATHS = {
    root: '/',

    login: '/login',
    dashboard: '/dashboard',
    overview: '/overview',
    equipment: '/equipment',
    schedule: '/schedule',
    alerts: '/alerts',
    noAccess: '/no-access',

    // 基本設定
    basicSettings: 'basic-settings',
    sourceManagement: 'source-management',
    scheduleManagement: 'schedule-management',
    scheduleManagementByOrg: (orgId: string) => `/${orgId}/basic-settings/schedule-management`,
    tagDetails: (id: string) => `tag-list/${id}`,
    equipmentManagement: 'equipment-management',
    equipmentTypeManagement: 'equipment-type-management',
    equipmentDetails: (id: string) => `equipment-management/${id}`,
    tagManagement: 'tag-management',
    equipmentTagList: 'equipment-tag-list',
    stationTagList: 'station-tag-list',

    // 冷站總腩
    chillerStationOverview: 'chiller-station-overview',
    chillerParameterEfficiencyReport: 'chiller-parameter',
    equipmentEfficiencyReport: 'equipment-efficiency',
    operationFaultRecord: 'operation-fault',

    // 設備模型訓練
    equipmentModelTraining: 'equipment-model-training',
    equipmentModelTrainingList: 'list',
    newEquipmentModel: 'new',
    equipmentList: 'equipment-list',

    // 節能分析自動調節
    energySavingAnalysis: 'energy-saving-analysis',
    demandForecastModelSettings: 'demand-forecast',
    controlStrategyList: 'control-strategy',
    historicalEnergySavingCommands: 'historical-commands',

    // 能效優化模擬
    efficiencyOptimization: 'efficiency-optimization',
    operationFaultSettings: 'fault-settings',


    notFound: '*',
} as const;

export default PATHS;
