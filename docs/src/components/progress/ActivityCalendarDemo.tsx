import { ActivityCalendar, type Activity } from '@lifeforge/ui'

function generateData(year: number): Activity[] {
  const data: Activity[] = []
  const date = new Date(year, 0, 1)

  while (date.getFullYear() === year) {
    const isoDate = [
      date.getFullYear(),
      `${date.getMonth() + 1}`.padStart(2, '0'),
      `${date.getDate()}`.padStart(2, '0')
    ].join('-')

    const count = (date.getDate() * 7 + date.getMonth() * 3) % 11

    data.push({
      count,
      date: isoDate,
      level: Math.min(Math.floor(count / 3), 4)
    })

    date.setDate(date.getDate() + 1)
  }

  return data
}

const data = generateData(new Date().getFullYear())

export default function ActivityCalendarDemo() {
  return (
    <ActivityCalendar
      data={data}
      labels={{
        totalCount: '{{count}} activities in {{year}}'
      }}
      style={{ marginInline: 'auto' }}
      tooltipContent={activity =>
        `${activity.count} activities on ${activity.date}`
      }
    />
  )
}
