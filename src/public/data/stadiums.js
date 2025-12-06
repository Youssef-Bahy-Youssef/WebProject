// Stadium Data Management
const StadiumData = {
    getStadiums() {
        return JSON.parse(localStorage.getItem('stadiums')) || [];
    },

    saveStadiums(stadiums) {
        localStorage.setItem('stadiums', JSON.stringify(stadiums));
    },

    createStadium(stadiumData) {
        const stadiums = this.getStadiums();
        const newStadium = {
            id: stadiums.length + 1,
            ...stadiumData
        };
        
        stadiums.push(newStadium);
        this.saveStadiums(stadiums);
        return newStadium;
    },

    getStadiumById(id) {
        const stadiums = this.getStadiums();
        return stadiums.find(stadium => stadium.id === id);
    },

    generateSeatLayout(rows, seatsPerRow) {
        const layout = [];
        for (let row = 1; row <= rows; row++) {
            const rowSeats = [];
            for (let seat = 1; seat <= seatsPerRow; seat++) {
                rowSeats.push({
                    row: row,
                    seat: seat,
                    status: 'vacant',
                    reservedBy: null
                });
            }
            layout.push(rowSeats);
        }
        return layout;
    },

    getSeatStatus(matchId, stadiumId) {
        const key = `match_${matchId}_stadium_${stadiumId}_seats`;
        const seats = JSON.parse(localStorage.getItem(key));
        
        if (!seats) {
            const stadium = this.getStadiumById(stadiumId);
            if (stadium) {
                const newSeats = this.generateSeatLayout(stadium.rows, stadium.seatsPerRow);
                localStorage.setItem(key, JSON.stringify(newSeats));
                return newSeats;
            }
            return null;
        }
        return seats;
    },

    reserveSeat(matchId, stadiumId, row, seat, userId) {
        const seats = this.getSeatStatus(matchId, stadiumId);
        const key = `match_${matchId}_stadium_${stadiumId}_seats`;
        
        if (seats && seats[row-1] && seats[row-1][seat-1]) {
            if (seats[row-1][seat-1].status === 'vacant') {
                seats[row-1][seat-1].status = 'reserved';
                seats[row-1][seat-1].reservedBy = userId;
                seats[row-1][seat-1].reservedAt = new Date().toISOString();
                localStorage.setItem(key, JSON.stringify(seats));
                return true;
            }
        }
        return false;
    },

    cancelReservation(matchId, stadiumId, row, seat) {
        const seats = this.getSeatStatus(matchId, stadiumId);
        const key = `match_${matchId}_stadium_${stadiumId}_seats`;
        
        if (seats && seats[row-1] && seats[row-1][seat-1]) {
            seats[row-1][seat-1].status = 'vacant';
            seats[row-1][seat-1].reservedBy = null;
            seats[row-1][seat-1].reservedAt = null;
            localStorage.setItem(key, JSON.stringify(seats));
            return true;
        }
        return false;
    }
};