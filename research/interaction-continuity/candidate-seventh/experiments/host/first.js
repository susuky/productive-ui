addSourceTools(
  ace.edit('editor'),
  editor=>{editor.focus();editor.execCommand('find')},
  editor=>location.hash ? decodeURIComponent(location.hash.slice(1)) : editor.getValue()
)
