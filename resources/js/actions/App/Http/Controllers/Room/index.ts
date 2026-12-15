import RoomTypeController from './RoomTypeController'
import RoomController from './RoomController'
import BedController from './BedController'
import RoomBlockController from './RoomBlockController'
import RoomBookingController from './RoomBookingController'

const Room = {
    RoomTypeController: Object.assign(RoomTypeController, RoomTypeController),
    RoomController: Object.assign(RoomController, RoomController),
    BedController: Object.assign(BedController, BedController),
    RoomBlockController: Object.assign(RoomBlockController, RoomBlockController),
    RoomBookingController: Object.assign(RoomBookingController, RoomBookingController),
}

export default Room