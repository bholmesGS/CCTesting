export async function init(sdk) {
  await sdk.whenReady()
  const title = sdk.$('.title')
  const subtitle = sdk.$('.subtitle')
  const card = sdk.$('.greeting-card')

  function applyProps(props) {
    if (title) title.textContent = props.greeting_title || "Brian's Greeting"
    if (subtitle) subtitle.textContent = props.greeting_subtitle || "Here's a new description for testing."
    if (card) card.style.background = props.card_background || ''
  }

  applyProps(sdk.getProps())
  sdk.on('propsChanged', (newProps) => { applyProps(newProps) })
}
