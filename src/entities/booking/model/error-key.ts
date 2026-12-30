/**
 * Key of the error toast of one booking, shared by confirm, cancel and complete: starting one
 * action removes the "Qayta urinish" of the other, which would undo it without a dialog.
 */
export const bookingErrorKey = (id: number) => `booking-${id}`
