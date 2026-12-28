<script lang="ts" setup>
import { Chart, registerables, type ChartData, type ChartOptions, type ScriptableContext } from "chart.js"
import { MatrixController, MatrixElement } from "chartjs-chart-matrix"
import "chartjs-adapter-dayjs-4"
import { color } from "chart.js/helpers"
import dayjs from "dayjs"
import advancedFormat from "dayjs/plugin/advancedFormat"

Chart.register(MatrixController, MatrixElement, ...registerables)

const props = defineProps<{ id: string }>()

const { data: heatmap } = await useFetch(`/api/heatmap/${props.id}`)
const mostGamesInADay = computed(() => (heatmap.value ? Math.max(...heatmap.value.map((e) => e.v), 5) : 5))

interface HeatmapPoint {
  x: string
  y: string
  d: string
  v: number
}

const getHeatmapPoint = (context: ScriptableContext<"matrix">) => context.raw as HeatmapPoint

/** Cell colour, stronger with more games that day. */
function cellColor(context: ScriptableContext<"matrix">, emptyAlpha: number, darken: number) {
  const { v } = getHeatmapPoint(context)
  if (v === 0) return `rgba(0, 0, 0, ${emptyAlpha})`
  return color("#00fafa")
    .alpha(Math.min(v / mostGamesInADay.value, 1))
    .darken(darken)
    .rgbString()
}

dayjs.extend(advancedFormat)
const formatDate = (date: string) => dayjs(date).locale("en").format("MMMM Do")

const data: ChartData<"matrix", HeatmapPoint[]> = {
  datasets: [
    {
      label: "My Matrix",
      data: heatmap.value ?? [],
      backgroundColor: (context) => cellColor(context, 0.3, 0),
      borderColor: (context) => cellColor(context, 0.1, 0.3),
      borderWidth: 1,
      // 53 weeks of 7 days, 4px apart
      width: ({ chart: { chartArea } }) => (chartArea ? (chartArea.right - chartArea.left) / 53 - 4 : 0),
      height: ({ chart: { chartArea } }) => (chartArea ? (chartArea.bottom - chartArea.top) / 7 - 4 : 0)
    }
  ]
}

const options: ChartOptions<"matrix"> = {
  aspectRatio: 6.4,
  plugins: {
    legend: {
      display: false
    },
    tooltip: {
      displayColors: false,
      callbacks: {
        title: () => "",
        label(context) {
          const point = context.raw as HeatmapPoint
          return point.v === 0 ? `No game on ${formatDate(point.d)}.` : `${point.v} games on ${formatDate(point.d)}.`
        }
      }
    }
  },
  scales: {
    y: {
      type: "category",
      labels: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
      position: "left",
      ticks: {
        maxRotation: 0,
        autoSkip: true,
        padding: 4,
        font: {
          size: 12
        }
      },
      reverse: false,
      offset: true,
      grid: {
        display: false,
        tickLength: 0
      }
    },
    x: {
      type: "time",
      position: "top",
      offset: true,
      time: {
        unit: "week",
        round: "week",
        isoWeekday: false,
        displayFormats: {
          week: "MMMM"
        }
      },
      ticks: {
        maxRotation: 0,
        autoSkip: true,
        padding: 4,
        font: {
          size: 12
        }
      },
      grid: {
        display: false,
        tickLength: 0
      }
    }
  }
}

const chartRef = ref<HTMLCanvasElement | null>(null)

onMounted(() => {
  if (chartRef.value) {
    new Chart<"matrix", HeatmapPoint[]>(chartRef.value, {
      type: "matrix",
      data,
      options
    })
  }
})
</script>
<template>
  <div v-if="heatmap && heatmap.length > 0">
    <canvas ref="chartRef"></canvas>
  </div>
  <div v-else>Oops there is an issue with this chart :(</div>
</template>
