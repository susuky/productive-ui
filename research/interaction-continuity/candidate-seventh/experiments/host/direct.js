addSourceTools(
  ace.edit('editor'),
  editor=>editor.execCommand('find'),
  editor=>editor.getValue()
)
