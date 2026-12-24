'use strict'
const hex = a => Array.from(new Uint8Array(a), b => b.toString(16).padStart(2,'0')).join('')
document.querySelector('#start').onclick = async function () {
  this.disabled = true
  const hashes = []
  for (let i = 1; i <= 9; i++) {
    const key = hex(crypto.getRandomValues(new Uint8Array(24)))
    hashes.push(hex(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(key))))
    const item = document.createElement('li')
    const button = document.createElement('button')
    button.textContent = 'Copy key '+i
    button.onclick = async () => {
      await navigator.clipboard.writeText(key)
      document.querySelector('output').textContent = 'Copied key '+i
    }
    const digest = document.createElement('code')
    digest.textContent = hashes[i-1]
    item.append(button,' SHA-256 ',digest)
    document.querySelector('ol').append(item)
  }
}
