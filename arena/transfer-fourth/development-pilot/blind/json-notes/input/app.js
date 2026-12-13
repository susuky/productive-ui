'use strict'
const sample = {
  "onDuty": "珮雯",
  "route": "春日巡迴書車 📚",
  "branches": [
    {
      "id": "east",
      "name": "東區",
      "stops": [
        {
          "name": "活動中心",
          "books": [
            {
              "title": "海邊的信",
              "copies": 3,
              "shelf": "03",
              "reserved": false
            },
            {
              "title": "夜班手記",
              "copies": 1,
              "shelf": "04",
              "reserved": true
            }
          ]
        },
        {
          "name": "榕樹公園",
          "books": [
            {
              "title": "青蛙與雨",
              "copies": 6,
              "shelf": "06",
              "reserved": null
            }
          ]
        }
      ]
    },
    {
      "id": "west",
      "name": "西區",
      "stops": [
        {
          "name": "市集",
          "books": [
            {
              "title": "日光",
              "copies": 5,
              "shelf": "02",
              "reserved": true
            }
          ]
        },
        {
          "name": "活動中心",
          "books": [
            {
              "title": "夜班手記",
              "copies": 4,
              "shelf": "4",
              "reserved": false
            },
            {
              "title": "海邊的信",
              "copies": 2,
              "shelf": "08",
              "reserved": null
            }
          ]
        }
      ]
    }
  ],
  "extraStops": [],
  "contact": null
}

const file = document.getElementById('file')
const filename = document.getElementById('filename')
const message = document.getElementById('message')
const editor = new JSONEditor(document.getElementById('editor'), {
  mode: 'tree',
  modes: ['tree', 'code'],
  language: 'en',
  history: true,
  search: true,
  onError(error) { message.textContent = error.message }
}, sample)

document.getElementById('open').onclick = () => file.click()
file.onchange = async () => {
  const chosen = file.files[0]
  if (!chosen) return
  try {
    const content = JSON.parse(await chosen.text())
    editor.set(content)
    filename.textContent = chosen.name
    message.textContent = ''
  } catch (error) {
    message.textContent = error.message
  }
  file.value = ''
}

document.getElementById('download').onclick = () => {
  try {
    const content = JSON.stringify(editor.get(), null, 2)
    const link = document.createElement('a')
    link.href = URL.createObjectURL(new Blob([content], {type: 'application/json'}))
    link.download = filename.textContent
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 1000)
    message.textContent = ''
  } catch (error) {
    message.textContent = error.message
  }
}
