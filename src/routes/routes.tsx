import { createBrowserRouter, Navigate } from "react-router-dom";
import PATHS from "./paths";
import Index from "@/pages/Index";
import OverviewPage from "@/pages/OverviewPage";
import BasicSettingsScheduleManagementPage from "@/pages/menu/BasicSettingsScheduleManagementPage";
import BasicSettingsSourceManagementPage from "@/pages/menu/BasicSettingsSourceManagementPage";
import BasicSettingsEquipmentTypeManagementPage from "@/pages/menu/BasicSettingsEquipmentTypeManagementPage";
import BasicSettingsEquipmentManagementPage from "@/pages/menu/BasicSettingsEquipmentManagementPage";
import BasicSettingsTagManagementPage from "@/pages/menu/BasicSettingsTagManagementPage";
import ChillerParameterPage from "@/pages/menu/ChillerParameterPage";
import EquipmentEfficiencyPage from "@/pages/menu/EquipmentEfficiencyPage";
import OperationFaultPage from "@/pages/menu/OperationFaultPage";
import EquipmentModelListPage from "@/pages/menu/EquipmentModelListPage";
import NewEquipmentModelPage from "@/pages/menu/NewEquipmentModelPage";
import DemandForecastPage from "@/pages/menu/DemandForecastPage";
import ControlStrategyPage from "@/pages/menu/ControlStrategyPage";
import HistoricalCommandsPage from "@/pages/menu/HistoricalCommandsPage";
import FaultSettingsPage from "@/pages/menu/FaultSettingsPage";
import { LoginPage } from "@/pages/$login/LoginPage";
import ProtectedRoute from "./ProtectedRoute";
import PublicRoute from "./PublicRoute";

export const router = createBrowserRouter([
    {
        element: <PublicRoute />,
        children: [
            {
                path: PATHS.login,
                element: <LoginPage />,
            },
        ],
    },
    {
        element: <ProtectedRoute />,
        children: [
            {
                path: PATHS.root,
                element: <Index />,
                children: [
                    {
                        index: true,
                        element: <Navigate to={PATHS.overview} replace />,
                    },
                    {
                        path: PATHS.overview,
                        element: <OverviewPage />,
                    },
                    {
                        path: `${PATHS.basicSettings}/${PATHS.scheduleManagement}`,
                        element: <BasicSettingsScheduleManagementPage />,
                    },
                    {
                        path: `${PATHS.basicSettings}/${PATHS.sourceManagement}`,
                        element: <BasicSettingsSourceManagementPage />,
                    },
                    {
                        path: `${PATHS.basicSettings}/${PATHS.equipmentTypeManagement}`,
                        element: <BasicSettingsEquipmentTypeManagementPage />,
                    },
                    {
                        path: `${PATHS.basicSettings}/${PATHS.equipmentManagement}`,
                        element: <BasicSettingsEquipmentManagementPage />,
                    },
                    {
                        path: `${PATHS.basicSettings}/${PATHS.tagManagement}`,
                        element: <BasicSettingsTagManagementPage />,
                    },
                    {
                        path: `${PATHS.chillerStationOverview}/${PATHS.chillerParameterEfficiencyReport}`,
                        element: <ChillerParameterPage />,
                    },
                    {
                        path: `${PATHS.chillerStationOverview}/${PATHS.equipmentEfficiencyReport}`,
                        element: <EquipmentEfficiencyPage />,
                    },
                    {
                        path: `${PATHS.chillerStationOverview}/${PATHS.operationFaultRecord}`,
                        element: <OperationFaultPage />,
                    },
                    {
                        path: `${PATHS.equipmentModelTraining}/${PATHS.equipmentModelTrainingList}`,
                        element: <EquipmentModelListPage />,
                    },
                    {
                        path: `${PATHS.equipmentModelTraining}/${PATHS.newEquipmentModel}`,
                        element: <NewEquipmentModelPage />,
                    },
                    {
                        path: `${PATHS.energySavingAnalysis}/${PATHS.demandForecastModelSettings}`,
                        element: <DemandForecastPage />,
                    },
                    {
                        path: `${PATHS.energySavingAnalysis}/${PATHS.controlStrategyList}`,
                        element: <ControlStrategyPage />,
                    },
                    {
                        path: `${PATHS.energySavingAnalysis}/${PATHS.historicalEnergySavingCommands}`,
                        element: <HistoricalCommandsPage />,
                    },
                    {
                        path: `${PATHS.efficiencyOptimization}/${PATHS.operationFaultSettings}`,
                        element: <FaultSettingsPage />,
                    },
                    {
                        path: PATHS.notFound,
                        element: <Navigate to={PATHS.overview} replace />,
                    },
                ],
            },
        ],
    },
]);

export default router;
