import Product from "../models/product.model.js";
import mongoose from "mongoose";

export const addProduct = async (req, res) => {
    try {
        const { title, description, images, collection, tag, mrp, price, stock, sku, packageSize, slug, metaTitle, metaDescription, isActive } = req.body;

        if (!title) return res.status(400).json({
            success: false,
            message: "Title is required"
        })
        if (!collection) {
            return res.status(400).json({
                success: false,
                message: "Collection is required"
            });
        }
        if (!mongoose.Types.ObjectId.isValid(collection)) {
            return res.status(400).json({
                success: false,
                message: "Invalid collection ID format"
            });
        }

        if (mrp !== undefined && price !== undefined) {
            const numMrp = Number(mrp);
            const numPrice = Number(price);

            if (isNaN(numMrp) || isNaN(numPrice)) return res.status(400).json({
                success: false,
                message: "MRP and Price must be valid numbers"
            })

            if (numMrp < numPrice) {
                return res.status(400).json({
                    success: false,
                    message: "MRP cannot be less than the selling Price"
                })
            }
        }
        if (!sku || sku.trim() === '') {
            return res.status(400).json({
                success: false,
                message: "SKU is required and cannot be empty"
            });
        }
        const existingSKU = await Product.findOne({ sku });
        if (existingSKU) return res.status(400).json({
            success: false,
            message: "SKU is already exist"
        });

        const product = await Product.create({
            title,
            description,
            images,
            collectionId: collection,
            tag,
            mrp,
            price,
            stock,
            sku,
            packageSize,
            slug,
            metaTitle,
            metaDescription,
            isActive
        })

        const updatedProduct = await Product.findById(product._id).populate('images').populate('collectionId')
        res.status(201).json({
            success: true,
            message: "Product created successfully",
            product: updatedProduct
        })
    } catch (err) {
        console.log(err.message)
        console.error("Error creating product:", err);
        if (err.name === 'ValidationError') {
            const messages = Object.values(err.errors).map(e => e.message);
            return res.status(400).json({
                success: false,
                message: messages.join(', ')
            });
        }
        if (err.code === 11000) {
            const field = Object.keys(err.keyPattern)[0];
            return res.status(400).json({
                success: false,
                message: `${field.toUpperCase()} already exists. Please use a different ${field}.`
            });
        }
        res.status(500).json({
            success: false,
            message: "500 Internal server error"
        })
    }
}

export const getAllProduct = async (req, res) => {
    try {
        const products = await Product.find().populate('images').populate('collectionId');
        res.status(200).json({
            success: true,
            message: "Product fetched successfully",
            count: products.length,
            product: products
        })
    } catch (err) {
        console.log('Controller error :- ', err.message)
        res.status(500).json({
            success: false,
            message: "500 Internal server error"
        })
    }
}

export const getProduct = async (req, res) => {
    try {
        const slug = req.params.slug;
        const product = await Product.findOne({ slug });
        if (!product) return res.status(404).json({
            success: false,
            message: "Product not found"
        })
        console.log(product)
        res.status(200).json({
            success: true,
            message: "Product fetched successfully",
            product
        })
    } catch (err) {
        console.log('Controller error :- ', err.message)
        res.status(500).json({
            success: false,
            message: "500 Internal server error"
        })
    }
}

export const updateProduct = async (req, res) => {
    try {
        const id = req.params.id;
        const {
            title,
            description,
            images,
            collection,
            tag,
            mrp,
            price,
            stock,
            sku,
            packageSize,
            slug,
            metaTitle,
            metaDescription,
            isActive
        } = req.body;

        const product = await Product.findById(id);
        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        if (title) product.title = title;
        if (description) product.description = description;
        if (images) product.images = images;
        if (collection) {
            if (!mongoose.Types.ObjectId.isValid(collection)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid collection ID format"
                });
            }
            product.collectionId = collection;
        }
        if (tag) product.tag = tag;
        if (sku) {
            if (sku.trim() === '') {
                return res.status(400).json({
                    success: false,
                    message: "SKU cannot be empty"
                });
            }
            const existingSKU = await Product.findOne({ sku, _id: { $ne: id } });
            if (existingSKU) return res.status(400).json({
                success: false,
                message: "SKU already exists"
            });
            product.sku = sku;
        }
        if (metaTitle) product.metaTitle = metaTitle;
        if (metaDescription) product.metaDescription = metaDescription;
        if (isActive !== undefined) product.isActive = isActive;
        if (mrp !== undefined || price !== undefined) {
            const numMrp = mrp !== undefined ? parseFloat(mrp) : product.mrp;
            const numPrice = price !== undefined ? parseFloat(price) : product.price;

            if ((mrp !== undefined && isNaN(numMrp)) || (price !== undefined && isNaN(numPrice))) {
                return res.status(400).json({
                    success: false,
                    message: "MRP and Price must be valid numbers"
                })
            }
            if (numMrp < numPrice) {
                return res.status(400).json({
                    success: false,
                    message: "MRP cannot be less than the selling Price"
                })
            }
            if (mrp !== undefined) product.mrp = numMrp;
            if (price !== undefined) product.price = numPrice;
        }
        if (stock) product.stock = stock;
        if (slug) {
            product.slug = slug;
            product._manualSlugUpdate = true;
        }

        if (packageSize) {
            const { length, width, height, dimensionUnit, weight, weightUnit } = packageSize;
            if (length === undefined || width === undefined || height === undefined || weight === undefined) {
                return res.status(400).json({
                    success: false,
                    message: "Package size must include length, width, height, and weight"
                });
            }
            const numLength = parseFloat(length);
            const numWidth = parseFloat(width);
            const numHeight = parseFloat(height);
            const numWeight = parseFloat(weight);
            if (isNaN(numLength) || isNaN(numWidth) || isNaN(numHeight) || isNaN(numWeight)) {
                return res.status(400).json({
                    success: false,
                    message: "Package dimensions and weight must be valid numbers"
                });
            }
            if (numLength < 0 || numWidth < 0 || numHeight < 0 || numWeight < 0) {
                return res.status(400).json({
                    success: false,
                    message: "Package dimensions and weight cannot be negative"
                });
            }
            if (dimensionUnit && !['cm', 'in'].includes(dimensionUnit)) {
                return res.status(400).json({
                    success: false,
                    message: "Dimension unit must be 'cm' or 'in'"
                });
            }

            if (weightUnit && !['kg', 'g', 'lb'].includes(weightUnit)) {
                return res.status(400).json({
                    success: false,
                    message: "Weight unit must be 'kg', 'g', or 'lb'"
                });
            }
            product.packageSize = {
                length: numLength,
                width: numWidth,
                height: numHeight,
                dimensionUnit: dimensionUnit || 'cm',
                weight: numWeight,
                weightUnit: weightUnit || 'kg'
            };
        }

        await product.save();
        delete product._manualSlugUpdate;

        const updatedProduct = await Product.findById(product._id).populate('images').populate('collectionId');

        res.status(200).json({
            success: true,
            message: "Product updated successfully",
            product: updatedProduct
        });
    } catch (err) {
        console.error("Error updating product:", err);

        if (err.name === 'ValidationError') {
            const messages = Object.values(err.errors).map(e => e.message);
            return res.status(400).json({
                success: false,
                message: messages.join(', ')
            });
        }

        if (err.code === 11000) {
            const field = Object.keys(err.keyPattern)[0];
            return res.status(400).json({
                success: false,
                message: `${field.toUpperCase()} already exists. Please use a different ${field}.`
            });
        }
        res.status(500).json({
            success: false,
            message: "500 Internal server error"
        })
    }
}

export const deleteProduct = async (req, res) => {
    try {
        const id = req.params.id;
        const product = await Product.findByIdAndDelete(id);
        if (!product) return res.status(404).json({
            success: false,
            message: "Product not found"
        })
        res.status(200).json({
            success: true,
            message: 'Product delete successfully'
        })
    } catch (err) {
        console.log('Controller error :- ', err.message)
        res.status(500).json({
            success: false,
            message: "500 Internal server error"
        })
    }
}