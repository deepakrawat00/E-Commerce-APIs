import Collection from "../models/collection.model.js";

export const addCollection = async (req, res) => {
    try {
        const { title, description, images, slug, metaTitle, metaDescription, isActive } = req.body;
        if (!title) return res.status(400).json({
            success: false,
            message: "Title is required"
        })
        const collection = await Collection.create({
            title,
            description,
            images,
            slug,
            metaTitle,
            metaDescription,
            isActive
        })
        res.status(201).json({
            success: true,
            message: "Collection created successfully",
            collection
        })
    } catch (err) {
        console.log(err.message)
        res.status(500).json({
            success: false,
            message: "500 Internal server error"
        })
    }
}

export const getCollection = async (req, res) => {
    try {
        const collection = await Collection.find().populate('images');
        res.status(200).json({
            success: true,
            message: "Collections fetched successfully",
            collection,
            count: collection.length
        })
    } catch (err) {
        console.log(err.message)
        res.status(500).json({
            success: false,
            message: "500 Internal server error"
        })
    }
}

export const getCollectionBySlug = async (req, res) => {
    try {
        const slug = req.params.slug;
        const collection = await Collection.findOne({ slug, isActive: true }).populate('images')
        if (!collection) return res.status(404).json({
            success: false,
            message: "Collection not found"
        })
        res.status(200).json({
            success: true,
            message: "Collections fetched successfully",
            collection
        })
    } catch (err) {
        console.log(err.message)
        res.status(500).json({
            success: false,
            message: "500 Internal server error"
        })
    }
}

export const updateCollection = async (req, res) => {
    try {
        const id = req.params.id;
        const { title, description, images, slug, metaTitle, metaDescription, isActive } = req.body;
        const collection = await Collection.findById(id);
        if (!collection) return res.status(404).json({
            success: false,
            message: "Collection not found"
        })
        if (title) collection.title = title;
        if (description) collection.description = description;
        if (metaTitle) collection.metaTitle = metaTitle;
        if (metaDescription) collection.metaDescription = metaDescription;
        if (isActive !== undefined) collection.isActive = isActive;

        if (slug) {
            collection.slug = slug;
            collection._manualSlugUpdate = true;
        }

        if (images) {
            if (images && collection.images && images !== collection.images.toString()) {
                collection.images = images;
            }
            collection.images = images;
        }
        await collection.save()
        delete collection._manualSlugUpdate;

        res.status(200).json({
            success: true,
            message: "Collection updated successfully",
            collection
        });
    } catch (err) {
        console.log(err.message)
        if (err.code === 11000) {
            return res.status(400).json({
                success: false,
                message: "Duplicate slug error. Please try again."
            });
        }
        res.status(500).json({
            success: false,
            message: "500 Internal server error"
        })
    }
}

export const deleteCollection = async (req, res) => {
    try {
        const id = req.params.id;
        const collection = await Collection.findByIdAndDelete(id);
        if (!collection) return res.status(404).json({
            success: false,
            message: "Collection not found"
        })
        res.status(200).json({
            success: true,
            message: "Collection deleted successfully"
        })
    } catch (err) {
        console.log(err.message)
        res.status(500).json({
            success: false,
            message: "500 Internal server error"
        })
    }
}