<script lang="ts" setup>
import dayjs from "dayjs"
import { Line } from "vue-chartjs"
import {
  Chart as ChartJS,
  Title,
  Tooltip,
  Legend,
  BarElement,
  CategoryScale,
  LinearScale,
  LineElement,
  PointElement
} from "chart.js"
import zoomPlugin from "chartjs-plugin-zoom"

ChartJS.register(Title, Tooltip, Legend, BarElement, CategoryScale, LinearScale, PointElement, LineElement, zoomPlugin)

const rankColors = {
  IRON: "#3f302c",
  BRONZE: "#471d12",
  SILVER: "#54646e",
  GOLD: "#c58d58",
  PLATINUM: "#206d94",
  EMERALD: "#1f6446",
  DIAMOND: "#4e79d3",
  MASTER: "#742fb9",
  GRANDMASTER: "#8a2030",
  CHALLENGER: "#54d4e6"
}

const props = defineProps<{ lpUpdates: (LpUpdateResponse & { prediction: boolean })[] }>()

const actualData = computed(() => props.lpUpdates.map((update) => (update.prediction ? null : update.LPC)))
const predictionData = computed(() => {
  const lastActualIndex = props.lpUpdates.findLastIndex((update) => !update.prediction)
  return props.lpUpdates.map((update, index) => (update.prediction || index === lastActualIndex ? update.LPC : null))
})
const peakLpc = computed(() => Math.max(...props.lpUpdates.map((update) => update.LPC), 0))

function formatLPC(LPC: number) {
  const { tier, rank, LP } = fromLPC(LPC)
  return tier === "MASTER" ? `${LP}LP` : `${tier[0]}${4 - RANKS.indexOf(rank)} ${LP}LP`
}
</script>
<template>
  <ClientOnly>
    <div class="relative h-full w-full">
      <Line
        class="cursor-pointer"
        id="my-chart-id"
        :data="{
          datasets: [
            {
              data: actualData,
              borderColor: props.lpUpdates.map((e) => rankColors[e.tier]),
              backgroundColor: props.lpUpdates.map((e) => rankColors[e.tier]),
              segment: {
                backgroundColor: (ctx) => rankColors[props.lpUpdates[ctx.p0DataIndex].tier],
                borderColor: (ctx) => rankColors[props.lpUpdates[ctx.p0DataIndex].tier]
              },
              borderWidth: 3
            },
            {
              data: predictionData,
              borderColor: '#67e8f9CC',
              backgroundColor: '#67e8f9CC',
              segment: {
                backgroundColor: '#67e8f9CC',
                borderColor: '#67e8f9CC'
              },
              pointRadius: 0,
              borderWidth: 3,
              borderDash: [4, 4]
            }
          ],
          labels: props.lpUpdates.map((e) => dayjs(e.date).format('DD/MM'))
        }"
        :options="{
          plugins: {
            zoom: {
              zoom: {
                wheel: {
                  enabled: true
                },
                pinch: {
                  enabled: true
                },
                mode: 'x'
              },
              pan: {
                enabled: true,
                mode: 'x',
                threshold: 0
              },
              limits: {
                x: {
                  minRange: 10
                }
              }
            },
            legend: {
              display: false
            },
            tooltip: {
              mode: 'index',
              intersect: false,
              xAlign: 'center',
              yAlign: 'bottom',
              displayColors: false,
              bodyAlign: 'center',
              titleAlign: 'center',
              titleFont: {
                family: 'Poppins'
              },
              bodyFont: {
                family: 'Poppins'
              },
              caretPadding: 8,
              callbacks: {
                title: ([item]) => {
                  const { tier, rank, LP } = props.lpUpdates[item.dataIndex]
                  return `${tier[0]} ${rank}  ${LP}LP`
                },
                label: (item) => item.label
              }
            }
          },
          maintainAspectRatio: false,
          scales: {
            x: {
              min: Math.max(props.lpUpdates.length - 100, 0),
              max: Math.max(props.lpUpdates.length - 1, 0)
            },
            y: {
              ticks: {
                callback: (value) => formatLPC(Number(value)),
                stepSize: 50
              },
              suggestedMax: peakLpc + 15
            }
          },
          layout: {
            padding: {
              top: 20
            }
          }
        }"
      />
    </div>
  </ClientOnly>
</template>
