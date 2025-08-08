import moment from "moment/moment"

export const FormatDate = (timestamp) => {
    return new Date(timestamp)
}

export const formatDateForText = (date) => {
   
    return moment(date).format('ll')
}

export const formatTime= (timestamp) => {
    const date = new Date(timestamp);
    const timeString = date.toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit'
    });
    return timeString;
}

export const getDatesRange = (startdate, endDate) => {
    const start = moment(new Date(startdate), 'MM/DD/YYYY');
    const end = moment(new Date(endDate), 'MM/DD/YYYY');
    const dates = [];

    while (start.isSameOrBefore(end)) {
        dates.push(start.format('MM/DD/YYYY'));
        start.add(1, 'days');
    }

    return dates;

}

export const GetDateRangeToDisplay = () => {
    const dateList = [];
    for (let i = 0; i <= 7; i++) {
        dateList.push({
            date: moment().add(i, 'days').format('DD'),
            month: moment().add(i, 'days').format('MM'),
            day: moment().add(i, 'days').format('ddd'),
            formatedDate: moment().add(i, 'days').format('L')
        })
        
    }
    return dateList;
}

export const GetPrevDateRangeToDisplay = () => {
  const dates = [];
  for (let i = 0; i <= 7; i++) {
    const date = moment().subtract(i, 'days');
    dates.push({
      date: date.format('DD'),
      day: date.format('dd'),
      formatedDate: date.format('L'),
    });
    }
    return dates;
};