const PATHS = {
    root: '/',
    auth: {
        login: 'login',
        register: 'register',
        authSettings: 'auth-settings',
        profile: 'profile',
    },
    dashboard: {
        root: 'dashboard',
        lv1: 'lv1',
        lv2: 'lv2',
        lv3: 'lv3',
        packages: 'packages',
        packageId: (packageId: string) => `package/${packageId}`,

    },
    app: {
        root: '/app',

        // 基本設定
        basicSettings: 'basic-settings',
        sourceManagement: 'source-management',
        scheduleManagement: 'schedule-management',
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
    },
    notFound: '*',
} as const;

export default PATHS;