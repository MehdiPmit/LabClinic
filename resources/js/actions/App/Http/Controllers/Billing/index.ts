import ServiceController from './ServiceController'
import BillController from './BillController'
import PaymentController from './PaymentController'
import RefundController from './RefundController'

const Billing = {
    ServiceController: Object.assign(ServiceController, ServiceController),
    BillController: Object.assign(BillController, BillController),
    PaymentController: Object.assign(PaymentController, PaymentController),
    RefundController: Object.assign(RefundController, RefundController),
}

export default Billing