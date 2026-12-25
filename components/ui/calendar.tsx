'use client'

import * as React from 'react'
import {
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
} from 'lucide-react'
import { DayButton, DayPicker, getDefaultClassNames } from 'react-day-picker'

import { cn } from '@/lib/utils'
import { Button, buttonVariants } from '@/components/ui/button'

const DayMarkerContext = React.createContext<
  ((date: Date) => React.ReactNode) | undefined
>(undefined)

function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  captionLayout = 'label',
  weekStartsOn = 1,
  buttonVariant = 'ghost',
  formatters,
  components,
  labels,
  dayMarker,
  ...props
}: React.ComponentProps<typeof DayPicker> & {
  buttonVariant?: React.ComponentProps<typeof Button>['variant']
  dayMarker?: (date: Date) => React.ReactNode
}) {
  const defaultClassNames = getDefaultClassNames()

  return (
    <DayMarkerContext.Provider value={dayMarker}>
      <DayPicker
        showOutsideDays={showOutsideDays}
        weekStartsOn={weekStartsOn}
        className={cn('bg-transparent p-0 select-none', className)}
        captionLayout={captionLayout}
        labels={{
          labelPrevious: () => 'Попередній місяць',
          labelNext: () => 'Наступний місяць',
          labelDayButton: (date, modifiers) =>
            `${date.toLocaleDateString('uk-UA', {
              day: 'numeric',
              month: 'long',
              year: 'numeric',
            })}${modifiers.today ? ', сьогодні' : ''}${modifiers.selected ? ', вибрано' : ''}`,
          ...labels,
        }}
        formatters={{
        formatMonthDropdown: (date) =>
          date.toLocaleString('uk-UA', { month: 'short' }),
        ...formatters,
      }}
      classNames={{
        root: cn('w-full', defaultClassNames.root),
        months: cn(
          'relative flex flex-col gap-4 md:flex-row',
          defaultClassNames.months,
        ),
        month: cn('flex w-full flex-col gap-3', defaultClassNames.month),
        nav: cn(
          'absolute inset-x-0 top-0 flex items-center justify-between',
          defaultClassNames.nav,
        ),
        button_previous: cn(
          buttonVariants({ variant: buttonVariant, size: 'icon-sm' }),
          'text-muted-foreground hover:text-foreground disabled:opacity-40',
          defaultClassNames.button_previous,
        ),
        button_next: cn(
          buttonVariants({ variant: buttonVariant, size: 'icon-sm' }),
          'text-muted-foreground hover:text-foreground disabled:opacity-40',
          defaultClassNames.button_next,
        ),
        month_caption: cn(
          'flex h-9 items-center justify-center px-10',
          defaultClassNames.month_caption,
        ),
        dropdowns: cn(
          'flex h-9 w-full items-center justify-center gap-1.5 text-sm font-medium',
          defaultClassNames.dropdowns,
        ),
        dropdown_root: cn(
          'relative rounded-[9px] border border-input bg-card px-2 has-focus:border-ring has-focus:ring-2 has-focus:ring-ring/25',
          defaultClassNames.dropdown_root,
        ),
        dropdown: cn(
          'absolute inset-0 bg-popover opacity-0',
          defaultClassNames.dropdown,
        ),
        caption_label: cn(
          'font-sans text-[15px] font-semibold tracking-[-0.015em] capitalize text-foreground',
          captionLayout === 'label'
            ? ''
            : 'flex h-9 items-center gap-1 rounded-[9px] pl-2 pr-1 [&>svg]:size-3.5 [&>svg]:text-muted-foreground',
          defaultClassNames.caption_label,
        ),
        table: 'w-full border-collapse',
        weekdays: cn('mt-1 flex', defaultClassNames.weekdays),
        weekday: cn(
          'flex-1 pb-2 text-center font-mono text-[10px] font-medium uppercase tracking-[0.08em] text-muted-foreground select-none',
          defaultClassNames.weekday,
        ),
        week: cn('mt-0.5 flex w-full', defaultClassNames.week),
        week_number_header: cn(
          'w-(--cell-size) select-none',
          defaultClassNames.week_number_header,
        ),
        week_number: cn(
          'text-[0.75rem] tabular-nums select-none text-muted-foreground',
          defaultClassNames.week_number,
        ),
        day: cn(
          'group/day relative aspect-square h-full w-full p-0 text-center select-none',
          defaultClassNames.day,
        ),
        range_start: cn('bg-accent', defaultClassNames.range_start),
        range_middle: cn('bg-accent/60', defaultClassNames.range_middle),
        range_end: cn('bg-accent', defaultClassNames.range_end),
        today: cn('text-foreground', defaultClassNames.today),
        outside: cn(
          'text-muted-foreground/45 aria-selected:text-muted-foreground/45',
          defaultClassNames.outside,
        ),
        disabled: cn(
          'text-muted-foreground opacity-40',
          defaultClassNames.disabled,
        ),
        hidden: cn('invisible', defaultClassNames.hidden),
        ...classNames,
      }}
      components={{
        Root: ({ className, rootRef, ...props }) => {
          return (
            <div
              data-slot="calendar"
              ref={rootRef}
              className={cn(className)}
              {...props}
            />
          )
        },
        Chevron: ({ className, orientation, ...props }) => {
          if (orientation === 'left') {
            return (
              <ChevronLeftIcon className={cn('size-4', className)} {...props} />
            )
          }

          if (orientation === 'right') {
            return (
              <ChevronRightIcon
                className={cn('size-4', className)}
                {...props}
              />
            )
          }

          return (
            <ChevronDownIcon className={cn('size-4', className)} {...props} />
          )
        },
        DayButton: CalendarDayButton,
        WeekNumber: ({ children, ...props }) => {
          return (
            <td {...props}>
              <div className="flex size-(--cell-size) items-center justify-center text-center">
                {children}
              </div>
            </td>
          )
        },
        ...components,
      }}
      {...props}
      />
    </DayMarkerContext.Provider>
  )
}

function CalendarDayButton({
  className,
  day,
  modifiers,
  children,
  ...props
}: React.ComponentProps<typeof DayButton>) {
  const defaultClassNames = getDefaultClassNames()
  const dayMarker = React.useContext(DayMarkerContext)
  const ref = React.useRef<HTMLButtonElement>(null)
  React.useEffect(() => {
    if (modifiers.focused) ref.current?.focus()
  }, [modifiers.focused])

  return (
    <Button
      ref={ref}
      variant="ghost"
      size="icon"
      data-day={day.date.toLocaleDateString('uk-UA')}
      data-selected-single={
        modifiers.selected &&
        !modifiers.range_start &&
        !modifiers.range_end &&
        !modifiers.range_middle
      }
      data-range-start={modifiers.range_start}
      data-range-end={modifiers.range_end}
      data-range-middle={modifiers.range_middle}
      data-today={modifiers.today}
      className={cn(
        'group-data-[focused=true]/day:relative group-data-[focused=true]/day:z-10 flex aspect-square size-auto h-full w-full min-w-(--cell-size) flex-col items-center justify-center gap-0.5 rounded-[10px] p-0 font-sans text-[13.5px] font-medium leading-none tabular-nums text-foreground transition-colors hover:bg-accent hover:text-accent-foreground data-[selected-single=true]:bg-primary data-[selected-single=true]:text-primary-foreground data-[selected-single=true]:hover:bg-primary data-[selected-single=true]:ring-0 data-[range-middle=true]:rounded-none data-[range-middle=true]:bg-accent data-[range-middle=true]:text-accent-foreground data-[range-start=true]:rounded-l-[10px] data-[range-start=true]:rounded-r-none data-[range-start=true]:bg-primary data-[range-start=true]:text-primary-foreground data-[range-start=true]:hover:bg-primary data-[range-end=true]:rounded-r-[10px] data-[range-end=true]:rounded-l-none data-[range-end=true]:bg-primary data-[range-end=true]:text-primary-foreground data-[range-end=true]:hover:bg-primary data-[today=true]:ring-1 data-[today=true]:ring-inset data-[today=true]:ring-[var(--brass)]',
        defaultClassNames.day,
        className,
      )}
      {...props}
    >
      {children}
      {dayMarker && (
        <span
          aria-hidden="true"
          className="pointer-events-none flex h-1.5 items-center justify-center gap-[3px]"
        >
          {dayMarker(day.date)}
        </span>
      )}
    </Button>
  )
}

export { Calendar, CalendarDayButton }
