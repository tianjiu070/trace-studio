export async function request(op, args={}) {
  const answer = await chrome.runtime.sendMessage({op,...args});
  if (!answer?.ok) throw new Error(answer?.error || 'Reload the extension and try again.');
  return answer.data;
}

export const editKey = pid => 'trace-edits-v1-'+pid;

export function saveFile(name, data) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
  a.download = name;
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),5000);
}
