const parseFormData = (req, res, next) => {
  if (!req.body) {
    return next();
  }

  if (req.body.variants && typeof req.body.variants === 'string') {
    try {
      req.body.variants = JSON.parse(req.body.variants);
    } catch (err) {
      console.error('Error parsing variants:', err);
    }
  }

  if (req.body.existingImages && typeof req.body.existingImages === 'string') {
    try {
      req.body.existingImages = JSON.parse(req.body.existingImages);
    } catch (err) {
      console.error('Error parsing existingImages:', err);
    }
  }

  if (req.body.isActive && typeof req.body.isActive === 'string') {
    req.body.isActive = req.body.isActive === 'true';
  }

  const numericFields = ['brandId', 'categoryId', 'price', 'mainImageIndex'];
  numericFields.forEach(field => {
    if (req.body[field] && typeof req.body[field] === 'string') {
      const parsed = field === 'price' ? parseFloat(req.body[field]) : parseInt(req.body[field], 10);
      if (!isNaN(parsed)) {
        req.body[field] = parsed;
      }
    }
  });

  next();
};

module.exports = parseFormData;
