const fs   = require('fs');
const path = require('path');

const menuPath = path.join(__dirname, '../data/menu.json');

const getMenu  = () => JSON.parse(fs.readFileSync(menuPath, 'utf-8'));
const saveMenu = (data) => fs.writeFileSync(menuPath, JSON.stringify(data, null, 2));

// GET /api/menu
const getAllMenu = (req, res) => {
  try {
    const { category } = req.query;
    let items = getMenu().filter(i => i.isAvailable);
    if (category && category !== 'all') {
      items = items.filter(i => i.category === category);
    }
    res.json({ success: true, count: items.length, items });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/menu/:id
const getMenuItem = (req, res) => {
  try {
    const items = getMenu();
    const item  = items.find(i => i.id === req.params.id);
    if (!item) return res.status(404).json({ success: false, message: 'Not found' });
    res.json({ success: true, item });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// POST /api/menu (admin)
const createMenuItem = (req, res) => {
  try {
    const items   = getMenu();
    const newItem = { id: Date.now().toString(), isAvailable: true, ...req.body };
    items.push(newItem);
    saveMenu(items);
    res.status(201).json({ success: true, item: newItem });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// PUT /api/menu/:id (admin)
const updateMenuItem = (req, res) => {
  try {
    const items = getMenu();
    const index = items.findIndex(i => i.id === req.params.id);
    if (index === -1) return res.status(404).json({ success: false, message: 'Not found' });
    items[index] = { ...items[index], ...req.body };
    saveMenu(items);
    res.json({ success: true, item: items[index] });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// DELETE /api/menu/:id (admin)
const deleteMenuItem = (req, res) => {
  try {
    let items = getMenu();
    items = items.filter(i => i.id !== req.params.id);
    saveMenu(items);
    res.json({ success: true, message: 'Deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { getAllMenu, getMenuItem, createMenuItem, updateMenuItem, deleteMenuItem };