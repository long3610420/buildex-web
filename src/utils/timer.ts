type EventItem = {
    name: 'string',
    event: Function,
    interval: number,
    executeNow: boolean,
    times: number
}
const eventList: Array<EventItem> = [];

setInterval(() => {
    eventList.forEach(item => {
        try{
            if(item.executeNow) {
                item.executeNow = false
                item.event()
            }else if(item.interval === item.times) {
                item.times = 1;
                item.event()
            }else {
                item.times++;
            }
        }catch(err) {
            console.log(err)
        }
    })
}, 1000)

export const setTimerInterval = ({name, event, interval, executeNow = true}) => {
    eventList.push({ name, event, interval, executeNow, times: 1 })
}

export const removeTimerInterval = (name) => {
    const index = eventList.findIndex(item => item.name === name);
    if(index >= 0) {
        eventList.splice(index, 1);
    }
}