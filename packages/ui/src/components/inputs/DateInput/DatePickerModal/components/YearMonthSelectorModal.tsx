import { zodResolver } from '@hookform/resolvers/zod'
import dayjs from 'dayjs'
import { range } from 'lodash'
import { useEffect } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { z } from 'zod'

import { FormModal } from '@/components/form/components/FormModal'
import { ListboxField } from '@/components/form/components/fields/ListboxField'

const schema = z.object({
  year: z.number(),
  month: z.number()
})

type FormData = z.infer<typeof schema>

export function YearMonthSelectorModal({
  onClose,
  data: { yearMonth, onSelect, startDate, endDate }
}: {
  onClose: () => void
  data: {
    yearMonth: dayjs.Dayjs
    startDate?: Date
    endDate?: Date
    onSelect: (year: number, month: number) => void
  }
}) {
  const currentYear = dayjs().year()
  const startYear = startDate !== undefined ? dayjs(startDate).year() : undefined
  const endYear = endDate !== undefined ? dayjs(endDate).year() : undefined

  function getMonthBounds(year: number) {
    let minMonth = 0
    let maxMonth = 11

    if (startDate !== undefined && year === dayjs(startDate).year()) {
      minMonth = dayjs(startDate).month()
    }

    if (endDate !== undefined && year === dayjs(endDate).year()) {
      maxMonth = dayjs(endDate).month()
    }

    return { maxMonth, minMonth }
  }

  const minYear = Math.min(
    currentYear - 80,
    startYear ?? currentYear - 80,
    endYear ?? currentYear - 80
  )
  const maxYear = Math.max(
    currentYear + 25,
    startYear ?? currentYear + 25,
    endYear ?? currentYear + 25
  )

  const initialYear = Math.min(
    Math.max(yearMonth.year(), startYear ?? minYear),
    endYear ?? maxYear
  )
  const initialMonthBounds = getMonthBounds(initialYear)
  const initialMonth = Math.min(
    Math.max(yearMonth.month(), initialMonthBounds.minMonth),
    initialMonthBounds.maxMonth
  )

  const form = useForm<FormData>({
    defaultValues: {
      year: initialYear,
      month: initialMonth
    },
    resolver: zodResolver(schema)
  })

  const selectedYear = useWatch({ control: form.control, name: 'year' })
  const monthBounds = getMonthBounds(selectedYear ?? initialYear)

  useEffect(() => {
    if (selectedYear === undefined) return

    const { minMonth, maxMonth } = getMonthBounds(selectedYear)
    const currentMonth = form.getValues('month')

    if (currentMonth < minMonth) {
      form.setValue('month', minMonth, { shouldValidate: true })
    } else if (currentMonth > maxMonth) {
      form.setValue('month', maxMonth, { shouldValidate: true })
    }
  }, [selectedYear])

  return (
    <FormModal
      form={form}
      submissionConfig={{
        icon: 'tabler:check',
        label: 'Select',
        handler: data => {
          let target = dayjs().year(data.year).month(data.month).startOf('month')

          if (
            startDate !== undefined &&
            target.isBefore(dayjs(startDate).startOf('month'))
          ) {
            target = dayjs(startDate).startOf('month')
          }

          if (
            endDate !== undefined &&
            target.isAfter(dayjs(endDate).startOf('month'))
          ) {
            target = dayjs(endDate).startOf('month')
          }

          onSelect(target.year(), target.month())
          onClose()
        }
      }}
      uiConfig={{
        icon: 'tabler:calendar',
        title: 'datePicker.yearMonth',
        onClose
      }}
    >
      <ListboxField
        required
        control={form.control}
        icon="tabler:calendar-month"
        label="Month"
        name="month"
        namespace={false}
        options={range(12).map(month => ({
          value: month,
          text: dayjs().month(month).format('MMMM'),
          disabled: month < monthBounds.minMonth || month > monthBounds.maxMonth
        }))}
      />
      <ListboxField
        required
        control={form.control}
        icon="tabler:calendar"
        label="Year"
        name="year"
        namespace={false}
        options={range(minYear, maxYear + 1)
          .filter(
            year =>
              (startYear === undefined || year >= startYear) &&
              (endYear === undefined || year <= endYear)
          )
          .map(year => ({
            value: year,
            text: `${year}`
          }))}
      />
    </FormModal>
  )
}
