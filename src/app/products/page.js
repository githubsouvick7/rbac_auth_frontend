"use client";

import { useEffect, useMemo, useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import RichTextEditor, {
  isRichTextEmpty,
  stripHtml,
} from "@/components/ui/rich-text-editor";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Plus, Trash } from "lucide-react";
import { toast } from "react-toastify";
import ConfirmDialog from "@/components/layout/ConfirmDialog";
import { fetcher } from "@/lib/fetcher";
import { MultiSelect } from "@/components/ui/multiselectDropdown";

export default function Products() {
  const [products, setProducts] = useState([]);
  const [brands, setBrands] = useState([]);
  const [models, setModels] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState({
    category: "",
    brandIds: [],
    modelIds: [],
    price: "",
    description: "",
  });
  const [deleteItem, setDeleteItem] = useState(null);

  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        const [productRes, modelRes, brandRes, categoryRes] = await Promise.all(
          [
            fetcher("/products"),
            fetcher("/models"),
            fetcher("/brands"),
            fetcher("/categories"),
          ],
        );
        setProducts(productRes.data || productRes || []);
        setModels(modelRes.data || modelRes || []);
        setBrands(brandRes.data || brandRes || []);
        setCategories(categoryRes.data || categoryRes || []);
      } catch (error) {
        toast.error(error.message || "Failed to fetch data");
      }
    };

    fetchInitialData();
  }, []);

  const refreshProducts = async () => {
    const res = await fetcher("/products");
    setProducts(res.data || res || []);
  };

  const handleAdd = async (e) => {
    e.preventDefault();

    if (
      !form.category ||
      !form.brandIds.length ||
      !form.modelIds.length ||
      !form.price ||
      isRichTextEmpty(form.description)
    ) {
      toast.error("All required fields must be filled");
      return;
    }

    try {
      const payload = {
        category: form.category,
        brand: form.brandIds,
        model: form.modelIds,
        price: Number(form.price),
        description: form.description,
      };

      await fetcher("/products", "POST", {
        ...payload,
      });

      setForm({
        category: "",
        brandIds: [],
        modelIds: [],
        price: "",
        description: "",
      });

      toast.success("Product added");
      refreshProducts();
    } catch (error) {
      toast.error(error.message || "Failed to add product");
    }
  };

  const handleDelete = async () => {
    if (!deleteItem?._id) return;
    try {
      await fetcher(`/products/${deleteItem._id}`, "DELETE");
      toast.success("Product deleted");
      setDeleteItem(null);
      refreshProducts();
    } catch (error) {
      toast.error(error.message || "Failed to delete product");
    }
  };

  const productItems = useMemo(
    () =>
      Array.isArray(products?.products)
        ? products.products
        : Array.isArray(products)
          ? products
          : [],
    [products],
  );

  const getBrandLabel = (item) => {
    if (Array.isArray(item.brand)) {
      return item.brand
        .map((brand) => brand?.name || brand?.brand_name || brand)
        .filter(Boolean)
        .join(", ");
    }
    return item.brand?.name || item.brand?.brand_name || "-";
  };

  const getModelLabel = (item) => {
    if (Array.isArray(item.model)) {
      return item.model
        .map((model) => model?.name || model?.model_name || model)
        .filter(Boolean)
        .join(", ");
    }
    return item.model?.name || item.model?.model_name || "-";
  };

  const filteredProducts = useMemo(
    () =>
      productItems.filter((p) =>
        `${p.name || p.title || ""} ${stripHtml(p.description || "")} ${getBrandLabel(p)} ${getModelLabel(p)}`
          .toLowerCase()
          .includes(search.toLowerCase()),
      ),
    [productItems, search],
  );

  return (
    <div>
      <form
        onSubmit={handleAdd}
        className="bg-card border rounded-2xl p-6 mb-6 shadow-sm"
      >
        <h3 className="font-semibold mb-4">Add Product</h3>

        <div className="grid md:grid-cols-4 gap-4">
          <div className="space-y-2">
            <Label>Category</Label>
            <Select
              value={form.category}
              onValueChange={(value) => setForm({ ...form, category: value })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select Category" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((cat) => (
                  <SelectItem key={cat._id} value={cat._id}>
                    {cat.name || cat.category_name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Brand</Label>
            <MultiSelect
              options={brands.map((brand) => ({
                ...brand,
                name: brand.name || brand.brand_name,
              }))}
              value={form.brandIds}
              onChange={(value) =>
                setForm({ ...form, brandIds: value, modelIds: [] })
              }
              placeholder="Select Brand(s)"
              valueKey="_id"
              labelKey="name"
            />
          </div>

          <div className="space-y-2">
            <Label>Model</Label>
            <MultiSelect
              options={models.filter((m) => {
                if (!form.brandIds.length) return true;
                const modelBrand =
                  m.brand?._id || m.brand_id?._id || m.brand_id || m.brand;
                return form.brandIds.includes(String(modelBrand));
              }).map((model) => ({
                ...model,
                name: model.name || model.model_name,
              }))}
              value={form.modelIds}
              onChange={(value) => setForm({ ...form, modelIds: value })}
              placeholder="Select Model(s)"
              valueKey="_id"
              labelKey="name"
            />
          </div>

          <div className="space-y-2">
            <Label>Price</Label>
            <Input
              placeholder="Amount"
              type="number"
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
            />
          </div>
        </div>

        <div className="mt-4 space-y-2">
          <Label>Description</Label>
          <RichTextEditor
            value={form.description}
            onChange={(value) => setForm({ ...form, description: value })}
          />
        </div>

        <Button type="submit" className="mt-4">
          <Plus className="h-4 w-4 mr-2" />
          Add Product
        </Button>
      </form>

      <div className="mb-4 flex justify-end">
        <Input
          className="w-full max-w-80"
          placeholder="Search product..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="border rounded-xl">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>SL</TableHead>
              <TableHead>Brand</TableHead>
              <TableHead>Model</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Price</TableHead>
              <TableHead>Description</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredProducts?.map((item, index) => (
              <TableRow key={item._id}>
                <TableCell>{index + 1}</TableCell>
                <TableCell>
                  {getBrandLabel(item)}
                </TableCell>
                <TableCell>
                  {getModelLabel(item)}
                </TableCell>
                <TableCell>
                  {item.category?.name || item.category?.category_name || "-"}
                </TableCell>
                <TableCell>{item.price || item.amount || "-"}</TableCell>
                <TableCell className="max-w-xs truncate">
                  {stripHtml(item.description) || "-"}
                </TableCell>
                <TableCell className="text-right">
                  <button
                    type="button"
                    className="p-2 text-sm border rounded-full bg-red-500 text-white"
                    onClick={() => setDeleteItem(item)}
                  >
                    <Trash className="h-4 w-4" />
                  </button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <ConfirmDialog
        open={!!deleteItem}
        onClose={() => setDeleteItem(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
