"use client";

import React, { useState, useEffect } from "react";
import { CreateReturnRequestItemInput, MasterProduct, MasterOutlet } from "@/types/retur";
import { toast } from "sonner";
import { Package, AlertCircle, Plus, Trash2, Check, ChevronsUpDown } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { cn } from "@/lib/utils";
import { searchMasterProducts, searchPrincipals, searchMasterOutlets } from "@/app/retur/actions";

interface SalesmanFormProps {
  formItems: CreateReturnRequestItemInput[];
  setFormItems: React.Dispatch<
    React.SetStateAction<CreateReturnRequestItemInput[]>
  >;
  onSubmit: (e: React.FormEvent) => void;
  isSubmitting: boolean;
  editingRequestId: string | null;
  outletName: string;
  setOutletName: (val: string) => void;
  outletNameError: string | null;
  principalName: string;
  setPrincipalName: (val: string) => void;
  principalNameError: string | null;
  masterProducts: MasterProduct[];
  initialPrincipals: string[];
  masterOutlets: MasterOutlet[];
}

export default function SalesmanForm({
  formItems,
  setFormItems,
  onSubmit,
  isSubmitting,
  editingRequestId,
  outletName,
  setOutletName,
  outletNameError,
  principalName,
  setPrincipalName,
  principalNameError,
  masterProducts,
  initialPrincipals,
  masterOutlets,
}: SalesmanFormProps) {
  const [productName, setProductName] = useState("");
  const [batchNumber, setBatchNumber] = useState("");
  const [expiredDate, setExpiredDate] = useState("");
  const [qtyReturn, setQtyReturn] = useState("");
  const [reason, setReason] = useState("");

  // Outlet combobox
  const [openOutlet, setOpenOutlet] = useState(false);
  const [outletSearch, setOutletSearch] = useState("");
  const [outletList, setOutletList] = useState<MasterOutlet[]>(masterOutlets);

  // Principal combobox
  const [openPrincipal, setOpenPrincipal] = useState(false);
  const [principalSearch, setPrincipalSearch] = useState("");
  const [principalList, setPrincipalList] = useState<string[]>(initialPrincipals);

  // Product combobox
  const [openProduct, setOpenProduct] = useState(false);
  const [productSearch, setProductSearch] = useState("");
  const [productList, setProductList] = useState<MasterProduct[]>([]);

  // Sync initial props
  useEffect(() => {
    setOutletList(masterOutlets);
  }, [masterOutlets]);

  useEffect(() => {
    setPrincipalList(initialPrincipals);
  }, [initialPrincipals]);

  // When principal changes, reload products for that principal
  useEffect(() => {
    if (principalName) {
      searchMasterProducts("", principalName).then(setProductList);
    } else {
      setProductList([]);
    }
  }, [principalName]);

  // Debounced search for outlets
  useEffect(() => {
    const delayDebounceFn = setTimeout(async () => {
      if (!outletSearch.trim()) {
        setOutletList(masterOutlets);
        return;
      }
      const results = await searchMasterOutlets(outletSearch.trim());
      setOutletList(results);
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [outletSearch, masterOutlets]);

  // Debounced search for principals
  useEffect(() => {
    const delayDebounceFn = setTimeout(async () => {
      if (!principalSearch.trim()) {
        setPrincipalList(initialPrincipals);
        return;
      }
      const results = await searchPrincipals(principalSearch.trim());
      setPrincipalList(results);
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [principalSearch, initialPrincipals]);

  // Debounced search for products (filtered by principal)
  useEffect(() => {
    if (!principalName) {
      setProductList([]);
      return;
    }

    const delayDebounceFn = setTimeout(async () => {
      const results = await searchMasterProducts(productSearch.trim(), principalName);
      setProductList(results);
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [productSearch, principalName]);

  const [itemErrors, setItemErrors] = useState<{ [key: string]: string }>({});

  const handleAddItem = () => {
    const errors: { [key: string]: string } = {};
    if (!productName || productName.trim().length < 3) {
      errors.productName = "Nama produk minimal 3 karakter.";
    }
    if (!batchNumber || batchNumber.trim().length < 1) {
      errors.batchNumber = "Nomor batch harus diisi.";
    }
    if (!expiredDate) {
      errors.expiredDate = "Tanggal kedaluwarsa harus diisi.";
    } else if (isNaN(Date.parse(expiredDate))) {
      errors.expiredDate = "Format tanggal tidak valid.";
    }
    const qty = parseInt(qtyReturn, 10);
    if (isNaN(qty) || qty < 1) {
      errors.qtyReturn = "Jumlah retur minimal 1.";
    }

    if (Object.keys(errors).length > 0) {
      setItemErrors(errors);
      return;
    }

    setItemErrors({});
    
    setFormItems((prev) => [
      ...prev,
      {
        product_name: productName.trim(),
        batch_number: batchNumber.trim(),
        expired_date: expiredDate,
        qty_return: qty,
        reason: reason.trim() || null,
      },
    ]);

    setProductName("");
    setBatchNumber("");
    setExpiredDate("");
    setQtyReturn("");
    setReason("");
    toast.success("Produk berhasil ditambahkan ke daftar retur.");
  };

  const handleRemoveItem = (index: number) => {
    setFormItems((prev) => prev.filter((_, i) => i !== index));
    toast.success("Produk dihapus dari daftar retur.");
  };

  // When principal changes, clear product selection and items
  const handlePrincipalChange = (newPrincipal: string) => {
    if (newPrincipal !== principalName) {
      setPrincipalName(newPrincipal);
      setProductName("");
      // Note: we don't clear formItems here — user might want to keep existing items
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Sub-form inputs */}
      <div className="lg:col-span-1 bg-white border border-slate-200 p-6 rounded-3xl shadow-sm space-y-5 h-fit">
        <h3 className="font-bold text-lg text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-3">
          <Plus size={18} className="text-indigo-600" />
          Tambah Produk
        </h3>

        {/* Principal must be selected first */}
        {!principalName && (
          <div className="text-center py-8 text-slate-400 text-xs">
            <Package size={28} className="mx-auto mb-2 text-slate-300" />
            Pilih <strong>Principal</strong> terlebih dahulu untuk menambah produk.
          </div>
        )}

        {principalName && (
          <div className="space-y-4">
            <div>
              <label className="block text-slate-600 text-xs font-semibold mb-1.5">
                Nama Produk
              </label>
              <Popover open={openProduct} onOpenChange={setOpenProduct}>
                <PopoverTrigger asChild>
                  <button
                    type="button"
                    role="combobox"
                    aria-expanded={openProduct}
                    className="w-full flex items-center justify-between bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-600 focus:border-indigo-600 transition-all text-left"
                  >
                    <span className="truncate">
                      {productName ? productName : "Pilih/Masukkan nama produk..."}
                    </span>
                    <ChevronsUpDown className="ml-2 h-3.5 w-3.5 shrink-0 opacity-50" />
                  </button>
                </PopoverTrigger>
                <PopoverContent className="w-72 p-0" align="start">
                  <Command shouldFilter={false}>
                    <CommandInput
                      placeholder="Cari produk..."
                      value={productSearch}
                      onValueChange={setProductSearch}
                    />
                    <CommandList>
                      <CommandEmpty className="p-2 text-center text-xs text-slate-500">
                        {productSearch.trim().length > 0 ? (
                          <button
                            type="button"
                            onClick={() => {
                              setProductName(productSearch.trim());
                              setOpenProduct(false);
                              setProductSearch("");
                            }}
                            className="w-full text-center py-2 px-3 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 rounded-xl font-bold transition-all"
                          >
                            Gunakan &quot;{productSearch}&quot;
                          </button>
                        ) : (
                          "Tidak ada hasil."
                        )}
                      </CommandEmpty>
                      <CommandGroup heading={`Produk (${principalName})`}>
                        {productList.map((prod) => (
                          <CommandItem
                            key={prod.id}
                            value={prod.product_name}
                            onSelect={(currentValue) => {
                              const found = productList.find(
                                (p) => p.product_name.toLowerCase() === currentValue.toLowerCase()
                              );
                              setProductName(found ? found.product_name : currentValue);
                              setOpenProduct(false);
                              setProductSearch("");
                            }}
                          >
                            <Check
                              className={cn(
                                "mr-2 h-4 w-4",
                                productName.toLowerCase() === prod.product_name.toLowerCase()
                                  ? "opacity-100"
                                  : "opacity-0"
                              )}
                            />
                            {prod.product_name}
                          </CommandItem>
                        ))}
                      </CommandGroup>
                    </CommandList>
                  </Command>
                </PopoverContent>
              </Popover>
              {itemErrors.productName && (
                <p className="text-[10px] text-rose-600 mt-1 flex items-center gap-1">
                  <AlertCircle size={10} /> {itemErrors.productName}
                </p>
              )}
            </div>

            <div>
              <label className="block text-slate-600 text-xs font-semibold mb-1.5">
                Nomor Batch
              </label>
              <input
                type="text"
                placeholder="Contoh: BATCH-12"
                value={batchNumber}
                onChange={(e) => setBatchNumber(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-600 focus:border-indigo-600 transition-all"
              />
              {itemErrors.batchNumber && (
                <p className="text-[10px] text-rose-600 mt-1 flex items-center gap-1">
                  <AlertCircle size={10} /> {itemErrors.batchNumber}
                </p>
              )}
            </div>

            <div>
              <label className="block text-slate-600 text-xs font-semibold mb-1.5">
                Tanggal Kedaluwarsa
              </label>
              <input
                type="date"
                value={expiredDate}
                onChange={(e) => setExpiredDate(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-600 focus:border-indigo-600 transition-all"
              />
              {itemErrors.expiredDate && (
                <p className="text-[10px] text-rose-600 mt-1 flex items-center gap-1">
                  <AlertCircle size={10} /> {itemErrors.expiredDate}
                </p>
              )}
            </div>

            <div>
              <label className="block text-slate-600 text-xs font-semibold mb-1.5">
                Jumlah Retur (Qty)
              </label>
              <input
                type="number"
                placeholder="0"
                value={qtyReturn}
                onChange={(e) => setQtyReturn(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-600 focus:border-indigo-600 transition-all"
              />
              {itemErrors.qtyReturn && (
                <p className="text-[10px] text-rose-600 mt-1 flex items-center gap-1">
                  <AlertCircle size={10} /> {itemErrors.qtyReturn}
                </p>
              )}
            </div>

            <div>
              <label className="block text-slate-600 text-xs font-semibold mb-1.5">
                Alasan Retur
              </label>
              <textarea
                placeholder="Alasan retur produk ini..."
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                rows={3}
                className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-600 focus:border-indigo-600 transition-all resize-none"
              />
            </div>

            <button
              type="button"
              onClick={handleAddItem}
              className="w-full bg-slate-100 hover:bg-indigo-600 hover:text-white text-indigo-600 font-bold py-2.5 rounded-xl text-xs transition-all duration-300 border border-slate-200"
            >
              + Tambah ke Daftar
            </button>
          </div>
        )}
      </div>

      {/* Items list and main submit action */}
      <div className="lg:col-span-2 space-y-6">
        <div className="bg-white border border-slate-200 p-6 rounded-3xl shadow-sm flex flex-col justify-between min-h-[400px]">
          <div>
            {/* Outlet Name Input */}
            <div className="mb-5 pb-5 border-b border-slate-100 flex flex-col gap-2">
              <label className="block text-slate-700 text-sm font-semibold">
                Nama Outlet
              </label>
              <Popover open={openOutlet} onOpenChange={setOpenOutlet}>
                <PopoverTrigger asChild>
                  <button
                    type="button"
                    role="combobox"
                    aria-expanded={openOutlet}
                    className="w-full flex items-center justify-between bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-850 focus:outline-none focus:ring-1 focus:ring-indigo-600 focus:border-indigo-600 transition-all font-semibold text-left font-sans"
                  >
                    {outletName ? outletName : "Pilih/Masukkan nama Outlet..."}
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                  </button>
                </PopoverTrigger>
                <PopoverContent className="w-80 p-0" align="start">
                  <Command shouldFilter={false}>
                    <CommandInput
                      placeholder="Cari outlet..."
                      value={outletSearch}
                      onValueChange={setOutletSearch}
                    />
                    <CommandList>
                      <CommandEmpty className="p-2 text-center text-xs text-slate-500">
                        {outletSearch.trim().length > 0 ? (
                          <button
                            type="button"
                            onClick={() => {
                              setOutletName(outletSearch.trim());
                              setOpenOutlet(false);
                              setOutletSearch("");
                            }}
                            className="w-full text-center py-2 px-3 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 rounded-xl font-bold transition-all"
                          >
                            Gunakan &quot;{outletSearch}&quot;
                          </button>
                        ) : (
                          "Tidak ada hasil."
                        )}
                      </CommandEmpty>
                      <CommandGroup heading="Daftar Master Outlet">
                        {outletList.map((outlet) => (
                          <CommandItem
                            key={outlet.id}
                            value={outlet.outlet_name}
                            onSelect={(currentValue) => {
                              const found = outletList.find(
                                (o) => o.outlet_name.toLowerCase() === currentValue.toLowerCase()
                              );
                              setOutletName(found ? found.outlet_name : currentValue);
                              setOpenOutlet(false);
                              setOutletSearch("");
                            }}
                          >
                            <Check
                              className={cn(
                                "mr-2 h-4 w-4",
                                outletName === outlet.outlet_name
                                  ? "opacity-100"
                                  : "opacity-0"
                              )}
                            />
                            {outlet.outlet_name}
                          </CommandItem>
                        ))}
                      </CommandGroup>
                    </CommandList>
                  </Command>
                </PopoverContent>
              </Popover>
              {outletNameError && (
                <p className="text-xs text-rose-600 mt-1 flex items-center gap-1">
                  <AlertCircle size={12} /> {outletNameError}
                </p>
              )}
            </div>

            {/* Principal Name Input */}
            <div className="mb-6 pb-6 border-b border-slate-100 flex flex-col gap-2">
              <label className="block text-slate-700 text-sm font-semibold">
                Nama Principal
              </label>
              <Popover open={openPrincipal} onOpenChange={setOpenPrincipal}>
                <PopoverTrigger asChild>
                  <button
                    type="button"
                    role="combobox"
                    aria-expanded={openPrincipal}
                    className="w-full flex items-center justify-between bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-850 focus:outline-none focus:ring-1 focus:ring-indigo-600 focus:border-indigo-600 transition-all font-semibold text-left font-sans"
                  >
                    {principalName ? principalName : "Pilih/Masukkan nama Principal..."}
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                  </button>
                </PopoverTrigger>
                <PopoverContent className="w-80 p-0" align="start">
                  <Command shouldFilter={false}>
                    <CommandInput
                      placeholder="Cari principal..."
                      value={principalSearch}
                      onValueChange={setPrincipalSearch}
                    />
                    <CommandList>
                      <CommandEmpty className="p-2 text-center text-xs text-slate-500">
                        {principalSearch.trim().length > 0 ? (
                          <button
                            type="button"
                            onClick={() => {
                              handlePrincipalChange(principalSearch.trim());
                              setOpenPrincipal(false);
                              setPrincipalSearch("");
                            }}
                            className="w-full text-center py-2 px-3 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 rounded-xl font-bold transition-all"
                          >
                            Gunakan &quot;{principalSearch}&quot;
                          </button>
                        ) : (
                          "Tidak ada hasil."
                        )}
                      </CommandEmpty>
                      <CommandGroup heading="Daftar Principal">
                        {principalList.map((p) => (
                          <CommandItem
                            key={p}
                            value={p}
                            onSelect={(currentValue) => {
                              const found = principalList.find(
                                (x) => x.toLowerCase() === currentValue.toLowerCase()
                              );
                              handlePrincipalChange(found || currentValue);
                              setOpenPrincipal(false);
                              setPrincipalSearch("");
                            }}
                          >
                            <Check
                              className={cn(
                                "mr-2 h-4 w-4",
                                principalName === p
                                  ? "opacity-100"
                                  : "opacity-0"
                              )}
                            />
                            {p}
                          </CommandItem>
                        ))}
                      </CommandGroup>
                    </CommandList>
                  </Command>
                </PopoverContent>
              </Popover>
              {principalNameError && (
                <p className="text-xs text-rose-600 mt-1 flex items-center gap-1">
                  <AlertCircle size={12} /> {principalNameError}
                </p>
              )}
            </div>

            <h3 className="font-bold text-lg text-slate-850 border-b border-slate-100 pb-3 mb-4">
              Daftar Produk yang Diretur ({formItems.length})
            </h3>

            {formItems.length === 0 ? (
              <div className="text-center py-20 text-slate-400 flex flex-col items-center gap-2">
                <Package size={36} className="text-slate-300" />
                Belum ada produk dalam daftar retur ini.
              </div>
            ) : (
              <div className="space-y-3 max-h-[350px] overflow-y-auto pr-2">
                {formItems.map((item, index) => (
                  <div
                    key={index}
                    className="bg-slate-50 border border-slate-200/60 p-4 rounded-xl flex justify-between items-center hover:border-slate-350 transition-colors"
                  >
                    <div className="space-y-1">
                      <p className="font-bold text-sm text-slate-800">
                        {item.product_name}
                      </p>
                      <div className="flex gap-4 text-xs text-slate-500">
                        <span>
                          Batch:{" "}
                          <strong className="text-slate-750">
                            {item.batch_number}
                          </strong>
                        </span>
                        <span>
                          Exp:{" "}
                          <strong className="text-slate-750">
                            {item.expired_date}
                          </strong>
                        </span>
                        <span>
                          Qty:{" "}
                          <strong className="text-slate-800 font-bold">
                            {item.qty_return}
                          </strong>
                        </span>
                      </div>
                      {item.reason && (
                        <p className="text-xs text-slate-500 italic">
                          Alasan: {item.reason}
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveItem(index)}
                      className="p-2 text-rose-600 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition-colors"
                      title="Hapus Produk"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="border-t border-slate-100 pt-6 mt-6">
            <button
              type="button"
              disabled={formItems.length === 0 || isSubmitting}
              onClick={onSubmit}
              className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-bold py-3.5 rounded-xl shadow-lg shadow-indigo-600/10 transition-all duration-300 text-sm"
            >
              {isSubmitting
                ? "Memproses..."
                : editingRequestId
                  ? "Simpan Perubahan Pengajuan Retur"
                  : "Kirim Pengajuan Retur"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
