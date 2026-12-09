const searchInput = document.getElementById('search');
const scopeSelect = document.getElementById('scope');
const compactButton = document.getElementById('compact');
const categories = document.querySelectorAll('.category');
const controls = document.querySelector('.controls');
const componentPicker = document.getElementById('component-picker');
const componentButton = document.getElementById('component');
const componentMenu = document.getElementById('component-options');
const componentLabel = document.getElementById('component-label');
const componentIcon = document.getElementById('component-icon');

const components = [
  { value: '', label: 'Any component' },
  { value: 'Sword', label: 'B.F. Sword', icon: 'bf-sword.webp' },
  { value: 'Bow', label: 'Recurve Bow', icon: 'recurve-bow.webp' },
  { value: 'Rod', label: 'Needlessly Large Rod', icon: 'needlessly-large-rod.webp' },
  { value: 'Tear', label: 'Tear of the Goddess', icon: 'tear-of-the-goddess.webp' },
  { value: 'Vest', label: 'Chain Vest', icon: 'chain-vest.webp' },
  { value: 'Cloak', label: 'Negatron Cloak', icon: 'negatron-cloak.webp' },
  { value: 'Belt', label: 'Giant’s Belt', icon: 'giants-belt.webp' },
  { value: 'Gloves', label: 'Sparring Gloves', icon: 'sparring-gloves.webp' },
  { value: 'Spatula', label: 'Spatula', icon: 'spatula.png' },
  { value: 'Pan', label: 'Frying Pan', icon: 'frying_pan.png' },
];
let selectedComponent = 0;

function filterItems() {
  const searchTerms = searchInput.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const component = components[selectedComponent].value;
  const scope = scopeSelect.value;
  let combatItems = 0;
  let specialItems = 0;

  for (const category of categories) {
    const isSpecial = category.dataset.special === 'true';
    const matchesScope = scope === 'all' || (scope === 'special') === isSpecial;
    let visibleItems = 0;

    for (const item of category.querySelectorAll('.item')) {
      const matchesComponent = !component || item.dataset.recipe.split('|').includes(component);
      const matchesSearch = searchTerms.every(term => item.dataset.search.includes(term));
      item.hidden = !(matchesScope && matchesComponent && matchesSearch);
      visibleItems += Number(!item.hidden);
    }

    category.hidden = visibleItems === 0;
    const link = document.querySelector(`nav a[href="#${category.id}"]`);
    if (link) link.hidden = category.hidden;
    if (isSpecial) specialItems += visibleItems;
    else combatItems += visibleItems;
  }

  document.getElementById('special-title').hidden = specialItems === 0;
  document.getElementById('empty').hidden = combatItems + specialItems > 0;
  document.getElementById('count').textContent = `${combatItems} combat items · ${specialItems} special recipes`;
}

const componentOptions = components.map(({ label, icon }, index) => {
  const option = document.createElement('button');
  option.type = 'button';
  option.setAttribute('role', 'option');
  option.setAttribute('aria-selected', index === selectedComponent);
  option.tabIndex = -1;

  if (icon) {
    const image = document.createElement('img');
    image.src = `assets/icons/${icon}`;
    image.alt = '';
    option.append(image);
  }

  option.append(label);
  option.addEventListener('click', () => {
    selectComponent(index);
    closeComponentMenu(true);
  });
  return option;
});
componentMenu.append(...componentOptions);

function selectComponent(index) {
  componentOptions[selectedComponent].setAttribute('aria-selected', 'false');
  selectedComponent = index;
  componentOptions[index].setAttribute('aria-selected', 'true');

  const { label, icon } = components[index];
  componentLabel.textContent = label;
  componentButton.setAttribute('aria-label', `Filter by component: ${label}`);
  componentIcon.hidden = !icon;
  if (icon) componentIcon.src = `assets/icons/${icon}`;
  filterItems();
}

function openComponentMenu() {
  componentMenu.hidden = false;
  componentButton.setAttribute('aria-expanded', 'true');
  componentOptions[selectedComponent].focus();
}

function closeComponentMenu(restoreFocus = false) {
  if (componentMenu.hidden) return;
  componentMenu.hidden = true;
  componentButton.setAttribute('aria-expanded', 'false');
  if (restoreFocus) componentButton.focus();
}

componentButton.addEventListener('click', () => {
  if (componentMenu.hidden) openComponentMenu();
  else closeComponentMenu(true);
});
componentButton.addEventListener('keydown', event => {
  if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    event.preventDefault();
    openComponentMenu();
  }
});
componentMenu.addEventListener('keydown', event => {
  const current = componentOptions.indexOf(document.activeElement);
  const last = componentOptions.length - 1;
  switch (event.key) {
    case 'ArrowDown':
      componentOptions[Math.min(current + 1, last)].focus();
      break;
    case 'ArrowUp':
      componentOptions[Math.max(current - 1, 0)].focus();
      break;
    case 'Home':
      componentOptions[0].focus();
      break;
    case 'End':
      componentOptions[last].focus();
      break;
    case 'Escape':
      closeComponentMenu(true);
      break;
    default:
      return;
  }
  event.preventDefault();
});
componentPicker.addEventListener('focusout', event => {
  if (event.relatedTarget && !componentPicker.contains(event.relatedTarget)) closeComponentMenu();
});
document.addEventListener('click', event => {
  if (!componentPicker.contains(event.target)) closeComponentMenu();
});

searchInput.addEventListener('input', filterItems);
scopeSelect.addEventListener('change', filterItems);
compactButton.addEventListener('click', () => {
  const active = document.body.classList.toggle('compact');
  compactButton.setAttribute('aria-pressed', active);
  compactButton.textContent = active ? 'Detailed view' : 'Compact view';
});
document.getElementById('reset').addEventListener('click', () => {
  searchInput.value = '';
  scopeSelect.value = 'all';
  selectComponent(0);
});
filterItems();

const controlsStart = document.getElementById('controls-start');
const stickyObserver = new IntersectionObserver(([entry]) => {
  controls.classList.toggle('is-stuck', entry.boundingClientRect.top < 0);
});
stickyObserver.observe(controlsStart);

const itemDialog = document.getElementById('item-dialog');
const dialogTitle = document.getElementById('item-dialog-title');
const dialogIcon = document.getElementById('item-dialog-icon');
const dialogEffect = document.getElementById('item-dialog-effect');
const dialogTerms = document.getElementById('item-dialog-terms');
let itemTrigger;

function emphasizeNumbers(container, text) {
  const parts = text.split(/(\d+(?:\.\d+)?%?)/g);
  const nodes = parts.map((part, index) => {
    if (index % 2 === 0) return part;
    const emphasis = document.createElement('strong');
    emphasis.textContent = part;
    return emphasis;
  });
  container.replaceChildren(...nodes);
}

document.querySelector('main').addEventListener('click', event => {
  const card = event.target.closest('article.item');
  if (!card) return;

  itemTrigger = card.querySelector('.item-details-trigger');
  const name = itemTrigger.textContent;
  const { effect, terms = [] } = itemDetails[name] ?? { effect: card.querySelector('.effect').textContent };
  dialogTitle.textContent = name;
  const icon = card.querySelector('img.icon');
  dialogIcon.hidden = !icon;
  if (icon) dialogIcon.src = icon.src;
  emphasizeNumbers(dialogEffect, effect);

  dialogTerms.replaceChildren();
  for (const term of terms) {
    const label = document.createElement('dt');
    const definition = document.createElement('dd');
    label.textContent = term;
    emphasizeNumbers(definition, itemTerms[term]);
    dialogTerms.append(label, definition);
  }
  dialogTerms.hidden = terms.length === 0;
  itemDialog.showModal();
});
itemDialog.addEventListener('click', event => {
  if (event.target === itemDialog) itemDialog.close();
});
itemDialog.addEventListener('close', () => itemTrigger.focus({ preventScroll: true }));
