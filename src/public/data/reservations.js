// Reservation Data Management
const ReservationData = {
    getReservations() {
        return JSON.parse(localStorage.getItem('reservations')) || [];
    },

    saveReservations(reservations) {
        localStorage.setItem('reservations', JSON.stringify(reservations));
    },

    createReservation(reservationData) {
        const reservations = this.getReservations();
        const reservationId = 'RES' + Date.now() + Math.random().toString(36).substr(2, 4).toUpperCase();
        
        const newReservation = {
            id: reservationId,
            ...reservationData,
            status: 'confirmed',
            createdAt: new Date().toISOString()
        };
        
        reservations.push(newReservation);
        this.saveReservations(reservations);
        return newReservation;
    },

    cancelReservation(reservationId) {
        const reservations = this.getReservations();
        const reservation = reservations.find(r => r.id === reservationId);
        
        if (reservation) {
            const matchDate = new Date(reservation.matchDateTime);
            const threeDaysBefore = new Date(matchDate.getTime() - (3 * 24 * 60 * 60 * 1000));
            const now = new Date();
            
            if (now <= threeDaysBefore) {
                reservation.status = 'cancelled';
                this.saveReservations(reservations);
                
                // Free up the seats
                reservation.seats.forEach(seat => {
                    StadiumData.cancelReservation(
                        reservation.matchId,
                        reservation.stadiumId,
                        seat.row,
                        seat.seat
                    );
                });
                
                return true;
            }
        }
        return false;
    },

    getUserReservations(userId) {
        const reservations = this.getReservations();
        return reservations.filter(r => 
            r.userId === userId && 
            r.status === 'confirmed'
        );
    },

    getMatchReservations(matchId) {
        const reservations = this.getReservations();
        return reservations.filter(r => 
            r.matchId === matchId && 
            r.status === 'confirmed'
        );
    }
};