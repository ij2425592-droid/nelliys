/**
 * Menu content — edit dishes, prices and photos here (see README).
 * Photos live in public/images/.
 */

export const CATEGORIES = [
  { id: 'all', label: 'All' },
  { id: 'mains', label: 'Mains' },
  { id: 'vegan', label: 'Vegan & Fasting' },
  { id: 'sides', label: 'Sides & Drinks' },
]

export const DISHES = [
  {
    id: 'doro-wat',
    name: 'Doro Wat',
    tag: 'Signature · Chef’s Pick',
    badge: 'Bestseller',
    category: 'mains',
    price: 'ETB 480',
    desc: 'Slow-braised chicken in rich berbere sauce, butter-poached eggs, served atop fresh injera',
    img: '/images/doro-wat.jpg',
    alt: 'Doro wat — chicken in glossy dark-red berbere stew with eggs, beside folded injera',
  },
  {
    id: 'kitfo',
    name: 'Kitfo',
    tag: 'Meat · Traditional',
    category: 'mains',
    price: 'ETB 420',
    desc: 'Ethiopian steak tartare seasoned with mitmita and spiced butter, with gomen on the side',
    img: '/images/kitfo.jpg',
    alt: 'Kitfo — minced beef with red mitmita spice, collard greens and kocho on a dark plate',
  },
  {
    id: 'tibs',
    name: 'Beef Tibs',
    tag: 'Meat · Traditional',
    category: 'mains',
    price: 'ETB 390',
    desc: 'Seared beef cubes with onions, jalapeño and rosemary, served sizzling from the pan',
    img: '/images/tibs.jpg',
    alt: 'Beef tibs — seared beef cubes with onions and jalapeño in a small cast-iron pan',
  },
  {
    id: 'beyaynetu',
    name: 'Beyaynetu',
    tag: 'Vegan · Daily',
    category: 'vegan',
    price: 'ETB 280',
    desc: 'Fasting platter with six seasonal vegetable wats arranged on fresh injera',
    img: '/images/beyaynetu.jpg',
    alt: 'Beyaynetu — vegetarian platter of colourful vegetable stews arranged on injera',
  },
  {
    id: 'shiro',
    name: 'Shiro Wot',
    tag: 'Vegan · Fasting',
    category: 'vegan',
    price: 'ETB 240',
    desc: 'Silky chickpea and berbere stew, a fasting-table favourite made the slow way',
    img: '/images/shiro.jpg',
    alt: 'Shiro wot — golden chickpea stew in a black clay pot beside injera',
  },
  {
    id: 'firfir',
    name: 'Injera Firfir',
    tag: 'Side · House-Made',
    category: 'sides',
    price: 'ETB 180',
    desc: 'Torn injera tossed with berbere-spiced stew and fresh chili',
    img: '/images/injera-firfir.jpg',
    alt: 'Injera firfir — torn injera pieces tossed in spiced stew on a dark plate',
  },
  {
    id: 'coffee',
    name: 'Ethiopian Coffee',
    tag: 'Beverage · Ceremony',
    category: 'sides',
    price: 'ETB 120',
    desc: 'Full traditional jebena ceremony, three rounds with frankincense',
    img: '/images/coffee.jpg',
    alt: 'Coffee ceremony — jebena pot pouring coffee into a small cup among roasted beans',
  },
]
