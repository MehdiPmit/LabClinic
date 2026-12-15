import DepartmentController from './DepartmentController'
import DoctorController from './DoctorController'
import DoctorScheduleController from './DoctorScheduleController'
import DoctorLeaveController from './DoctorLeaveController'
import DoctorSlotController from './DoctorSlotController'

const Doctor = {
    DepartmentController: Object.assign(DepartmentController, DepartmentController),
    DoctorController: Object.assign(DoctorController, DoctorController),
    DoctorScheduleController: Object.assign(DoctorScheduleController, DoctorScheduleController),
    DoctorLeaveController: Object.assign(DoctorLeaveController, DoctorLeaveController),
    DoctorSlotController: Object.assign(DoctorSlotController, DoctorSlotController),
}

export default Doctor