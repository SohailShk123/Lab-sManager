import React, { useState, useEffect } from 'react';

export default function Admin() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [pin, setPin] = useState('');

  // Lab, Theme & Dual Signature Config State
  const [config, setConfig] = useState({
    labName: '',
    ownerName: '',
    ownerDegree: '',
    labAddress: '',
    phone: '',
    email: '',
    marginTop: '32',
    marginBottom: '10',
    reportTemplate: 'blue',
    // Right Corner Signature
    showSignature: false,
    signatoryName: '',
    signatoryTitle: '',
    // Left Corner Signature
    showTechSignature: false,
    techName: '',
    techTitle: '',
  });

  // Signature Image Preview States
  const [signaturePreview, setSignaturePreview] = useState(null);
  const [techSignaturePreview, setTechSignaturePreview] = useState(null);

  // Cloud Backup States
  const [cloudCount, setCloudCount] = useState(0);
  const [downloadLimit, setDownloadLimit] = useState(1000);
  const [isDownloading, setIsDownloading] = useState(false);

  const api = window.electronAPI || window.api;

  useEffect(() => {
    if (!isAuthenticated) return;

    // 1. Load Lab & Signature Text Config
    if (api?.getConfig) {
      api.getConfig().then((data) => {
        if (data && Object.keys(data).length > 0) {
          setConfig((prev) => ({
            ...prev,
            ...data,
            marginTop:
              data.marginTop !== undefined && data.marginTop !== ''
                ? data.marginTop
                : prev.marginTop,
            marginBottom:
              data.marginBottom !== undefined && data.marginBottom !== ''
                ? data.marginBottom
                : prev.marginBottom,
            showSignature:
              data.showSignature === true || data.showSignature === 'true',
            showTechSignature:
              data.showTechSignature === true ||
              data.showTechSignature === 'true',
          }));
        }
      });
    }

    // 2. Load Right Corner Signature Image
    if (api?.getSignature) {
      api.getSignature().then((res) => {
        if (res?.success && res.dataUrl) {
          setSignaturePreview(res.dataUrl);
        }
      });
    }

    // 3. Load Left Corner Signature Image
    if (api?.getTechSignature) {
      api.getTechSignature().then((res) => {
        if (res?.success && res.dataUrl) {
          setTechSignaturePreview(res.dataUrl);
        }
      });
    }

    // 4. Load Cloud Backup Record Count
    if (api?.checkCloudBackupSize) {
      api.checkCloudBackupSize().then((res) => {
        if (res?.success) setCloudCount(res.totalRecords);
      });
    }
  }, [isAuthenticated]);

  const handleLogin = (e) => {
    e.preventDefault();
    if (pin === 'unknown_2169') setIsAuthenticated(true);
    else alert('Incorrect PIN!');
  };

  const handleSave = async () => {
    if (api?.saveConfig) {
      await api.saveConfig(config);
      alert('Settings Saved Successfully!');
    }
  };

  // Right Corner Signature Upload & Remove
  const handleSignatureUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async () => {
      const base64 = reader.result;
      if (api?.saveSignature) {
        const res = await api.saveSignature(base64);
        if (res?.success) {
          setSignaturePreview(base64);
          alert('Right Corner Signature Uploaded!');
        } else {
          alert('Failed to save signature: ' + (res?.error || 'Unknown error'));
        }
      } else {
        alert('Error: Signature API missing in preload.');
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleDeleteSignature = async () => {
    if (api?.deleteSignature) {
      await api.deleteSignature();
      setSignaturePreview(null);
    }
  };

  // Left Corner Signature Upload & Remove
  const handleTechSignatureUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async () => {
      const base64 = reader.result;
      if (api?.saveTechSignature) {
        const res = await api.saveTechSignature(base64);
        if (res?.success) {
          setTechSignaturePreview(base64);
          alert('Left Corner Signature Uploaded!');
        } else {
          alert('Failed to save signature: ' + (res?.error || 'Unknown error'));
        }
      } else {
        alert('Error: Left Signature API missing in preload.');
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleDeleteTechSignature = async () => {
    if (api?.deleteTechSignature) {
      await api.deleteTechSignature();
      setTechSignaturePreview(null);
    }
  };

  // Cloud Restore Download Handler
  const handleDownload = async () => {
    if (api?.restoreFromCloud) {
      setIsDownloading(true);
      const res = await api.restoreFromCloud(downloadLimit);
      setIsDownloading(false);
      alert(res.message);
    } else {
      alert('Error: Backend connection missing.');
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="flex flex-col items-center justify-center mt-20">
        <h2 className="text-xl font-bold mb-4">Admin Setup (Locked)</h2>
        <form onSubmit={handleLogin} className="flex gap-2">
          <input
            type="password"
            placeholder="Enter Admin PIN"
            className="border p-2 rounded outline-none focus:ring-2 focus:ring-blue-500"
            value={pin}
            onChange={(e) => setPin(e.target.value)}
          />
          <button
            type="submit"
            className="bg-blue-600 text-white px-4 py-2 rounded font-bold cursor-pointer"
          >
            Unlock
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto mt-10 mb-10 space-y-6">
      {/* 🟢 1. Lab Print & Digital Signature Settings */}
      <div className="bg-white p-6 rounded shadow border">
        <h2 className="text-2xl font-bold mb-6 border-b pb-2">
          Lab Print Settings
        </h2>

        <div className="space-y-4">
          <div>
            <label className="block font-semibold">Lab Name (For PDF)</label>
            <input
              type="text"
              className="w-full border p-2 rounded mt-1 outline-none focus:ring-2 focus:ring-blue-500"
              value={config.labName}
              onChange={(e) =>
                setConfig({ ...config, labName: e.target.value })
              }
              placeholder="e.g. Prime Plus Diagnostics"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold">
                Lab Owner / Pathologist Name
              </label>
              <input
                type="text"
                className="w-full border p-2 rounded mt-1 outline-none focus:ring-2 focus:ring-blue-500"
                value={config.ownerName || ''}
                onChange={(e) =>
                  setConfig({ ...config, ownerName: e.target.value })
                }
                placeholder="e.g. Dr. Rajesh Deshmukh"
              />
            </div>
            <div>
              <label className="block font-semibold">
                Degree / Qualification
              </label>
              <input
                type="text"
                className="w-full border p-2 rounded mt-1 outline-none focus:ring-2 focus:ring-blue-500"
                value={config.ownerDegree || ''}
                onChange={(e) =>
                  setConfig({ ...config, ownerDegree: e.target.value })
                }
                placeholder="e.g. M.B.B.S., M.D. (Pathology)"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold">Lab Address</label>
            <input
              type="text"
              className="w-full border p-2 rounded mt-1 outline-none focus:ring-2 focus:ring-blue-500"
              value={config.labAddress}
              onChange={(e) =>
                setConfig({ ...config, labAddress: e.target.value })
              }
              placeholder="e.g. 123 Health Street, Pune"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold">Phone Number</label>
              <input
                type="text"
                className="w-full border p-2 rounded mt-1 outline-none focus:ring-2 focus:ring-blue-500"
                value={config.phone || ''}
                onChange={(e) =>
                  setConfig({ ...config, phone: e.target.value })
                }
                placeholder="e.g. +91 98765 43210"
              />
            </div>
            <div>
              <label className="block font-semibold">Email ID</label>
              <input
                type="email"
                className="w-full border p-2 rounded mt-1 outline-none focus:ring-2 focus:ring-blue-500"
                value={config.email || ''}
                onChange={(e) =>
                  setConfig({ ...config, email: e.target.value })
                }
                placeholder="e.g. lab@example.com"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold">
                Letterhead Top Margin (mm)
              </label>
              <input
                type="number"
                className="w-full border p-2 rounded mt-1 outline-none focus:ring-2 focus:ring-blue-500"
                value={config.marginTop}
                onChange={(e) =>
                  setConfig({ ...config, marginTop: e.target.value })
                }
              />
            </div>
            <div>
              <label className="block font-semibold">
                Letterhead Bottom Margin (mm)
              </label>
              <input
                type="number"
                className="w-full border p-2 rounded mt-1 outline-none focus:ring-2 focus:ring-blue-500"
                value={config.marginBottom}
                onChange={(e) =>
                  setConfig({ ...config, marginBottom: e.target.value })
                }
              />
            </div>
          </div>

          {/* ✍️ Dual Signature Section (Left & Right Corner) */}
          <div className="pt-4 mt-4 border-t border-gray-200">
            <h3 className="text-lg font-bold text-gray-800 mb-3">
              ✍️ Report Signatures (Left & Right Corner)
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* LEFT CORNER SIGNATURE */}
              <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-3">
                <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                  <span className="font-bold text-sm text-slate-800">
                    Left Corner Sign
                  </span>
                  <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={config.showTechSignature}
                      onChange={(e) =>
                        setConfig({
                          ...config,
                          showTechSignature: e.target.checked,
                        })
                      }
                      className="w-4 h-4 cursor-pointer"
                    />
                    <span>Show</span>
                  </label>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Name
                  </label>
                  <input
                    type="text"
                    value={config.techName || ''}
                    onChange={(e) =>
                      setConfig({ ...config, techName: e.target.value })
                    }
                    placeholder="e.g. Mr. Rahul Patil / Dr. Name"
                    className="w-full border bg-white rounded-lg px-3 py-2 text-xs outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Role / Degree
                  </label>
                  <input
                    type="text"
                    value={config.techTitle || ''}
                    onChange={(e) =>
                      setConfig({ ...config, techTitle: e.target.value })
                    }
                    placeholder="e.g. DMLT / Lab Technician / Checked By"
                    className="w-full border bg-white rounded-lg px-3 py-2 text-xs outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>

                <div className="flex items-center gap-3 pt-1">
                  <label className="px-3 py-1.5 bg-blue-50 border border-blue-200 text-blue-700 font-semibold rounded-lg text-xs cursor-pointer hover:bg-blue-100">
                    📤 Upload Sign
                    <input
                      type="file"
                      accept="image/png, image/jpeg, image/webp"
                      onChange={handleTechSignatureUpload}
                      className="hidden"
                    />
                  </label>

                  {techSignaturePreview && (
                    <div className="flex items-center gap-2 bg-white px-2 py-1 rounded-lg border">
                      <img
                        src={techSignaturePreview}
                        alt="Left Sign Preview"
                        className="h-8 max-w-[90px] object-contain"
                      />
                      <button
                        type="button"
                        onClick={handleDeleteTechSignature}
                        className="text-[11px] font-bold text-rose-600 hover:underline cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* RIGHT CORNER SIGNATURE */}
              <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-3">
                <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                  <span className="font-bold text-sm text-slate-800">
                    Right Corner Sign
                  </span>
                  <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={config.showSignature}
                      onChange={(e) =>
                        setConfig({
                          ...config,
                          showSignature: e.target.checked,
                        })
                      }
                      className="w-4 h-4 cursor-pointer"
                    />
                    <span>Show</span>
                  </label>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Name
                  </label>
                  <input
                    type="text"
                    value={config.signatoryName || ''}
                    onChange={(e) =>
                      setConfig({ ...config, signatoryName: e.target.value })
                    }
                    placeholder="e.g. Dr. A. K. Sharma"
                    className="w-full border bg-white rounded-lg px-3 py-2 text-xs outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Role / Degree
                  </label>
                  <input
                    type="text"
                    value={config.signatoryTitle || ''}
                    onChange={(e) =>
                      setConfig({ ...config, signatoryTitle: e.target.value })
                    }
                    placeholder="e.g. MD Pathology / Authorized Signatory"
                    className="w-full border bg-white rounded-lg px-3 py-2 text-xs outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>

                <div className="flex items-center gap-3 pt-1">
                  <label className="px-3 py-1.5 bg-blue-50 border border-blue-200 text-blue-700 font-semibold rounded-lg text-xs cursor-pointer hover:bg-blue-100">
                    📤 Upload Sign
                    <input
                      type="file"
                      accept="image/png, image/jpeg, image/webp"
                      onChange={handleSignatureUpload}
                      className="hidden"
                    />
                  </label>

                  {signaturePreview && (
                    <div className="flex items-center gap-2 bg-white px-2 py-1 rounded-lg border">
                      <img
                        src={signaturePreview}
                        alt="Right Sign Preview"
                        className="h-8 max-w-[90px] object-contain"
                      />
                      <button
                        type="button"
                        onClick={handleDeleteSignature}
                        className="text-[11px] font-bold text-rose-600 hover:underline cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* 🎨 Report Template / Theme Selector */}
          <div className="pt-4 mt-4 border-t border-gray-200">
            <h3 className="text-lg font-bold text-gray-800 mb-3">
              🎨 Digital PDF Report Template
            </h3>
            <div className="grid grid-cols-3 gap-3">
              {[
                { id: 'blue', name: 'Medical Blue', desc: 'Classic corporate look', color: 'bg-blue-900', ring: 'border-blue-600 bg-blue-50' },
                { id: 'emerald', name: 'Emerald Care', desc: 'Modern diagnostic look', color: 'bg-emerald-800', ring: 'border-emerald-600 bg-emerald-50' },
                { id: 'maroon', name: 'Royal Maroon', desc: 'Premium hospital look', color: 'bg-rose-900', ring: 'border-rose-700 bg-rose-50' },
                { id: 'teal', name: 'Clinical Teal', desc: 'Fresh lab chain look', color: 'bg-teal-800', ring: 'border-teal-600 bg-teal-50' },
                { id: 'indigo', name: 'Royal Indigo', desc: 'Specialty clinic look', color: 'bg-indigo-900', ring: 'border-indigo-600 bg-indigo-50' },
                { id: 'slate', name: 'Executive Slate', desc: 'Minimal monochrome look', color: 'bg-slate-900', ring: 'border-slate-700 bg-slate-100' },
                { id: 'amber', name: 'Heritage Gold', desc: 'Warm trust & hospital', color: 'bg-amber-800', ring: 'border-amber-600 bg-amber-50' },
              ].map((tpl) => {
                const isSelected = (config.reportTemplate || 'blue') === tpl.id;
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() =>
                      setConfig({ ...config, reportTemplate: tpl.id })
                    }
                    className={`p-3 rounded-lg border-2 text-left transition cursor-pointer ${
                      isSelected
                        ? tpl.ring
                        : 'border-gray-200 hover:border-gray-300 bg-white'
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`w-4 h-4 rounded-full ${tpl.color}`} />
                      <span className="font-bold text-sm text-gray-800">
                        {tpl.name}
                      </span>
                    </div>
                    <p className="text-[11px] text-gray-500">{tpl.desc}</p>
                  </button>
                );
              })}
            </div>
          </div>

          <button
            onClick={handleSave}
            className="mt-4 bg-green-600 text-white px-6 py-2 rounded font-bold cursor-pointer hover:bg-green-700 transition"
          >
            Save Settings
          </button>
        </div>
      </div>

      {/* 🔵 2. Cloud Backup Restore */}
      <div className="bg-white p-6 rounded shadow border">
        <h2 className="text-2xl font-bold mb-4 border-b pb-2">
          ☁️ Cloud Data Recovery
        </h2>

        <p className="mb-4 text-gray-700">
          Total Records Available on Cloud:{' '}
          <span className="font-bold text-blue-600 text-lg">{cloudCount}</span>
        </p>

        {cloudCount > 0 ? (
          <div className="bg-blue-50 p-4 rounded border border-blue-100 flex flex-col md:flex-row md:items-center gap-4">
            <div className="flex-1">
              <label className="block font-semibold mb-1">
                Select records to download:
              </label>
              <select
                value={downloadLimit}
                onChange={(e) => setDownloadLimit(Number(e.target.value))}
                className="w-full p-2 border rounded outline-none bg-white"
                disabled={isDownloading}
              >
                <option value={1000}>Latest 1,000 Records</option>
                <option value={5000}>Latest 5,000 Records</option>
                <option value={10000}>Latest 10,000 Records</option>
                <option value={cloudCount}>Download All ({cloudCount})</option>
              </select>
            </div>

            <button
              onClick={handleDownload}
              disabled={isDownloading}
              className={`px-6 py-2 rounded font-bold text-white transition mt-6 md:mt-0 ${
                isDownloading
                  ? 'bg-gray-400 cursor-not-allowed'
                  : 'bg-blue-600 hover:bg-blue-700 cursor-pointer'
              }`}
            >
              {isDownloading ? 'Downloading...' : 'Start Download'}
            </button>
          </div>
        ) : (
          <div className="p-3 bg-yellow-50 text-yellow-700 rounded font-semibold text-center border border-yellow-200">
            No backup found on the cloud yet. Please run the app to auto-sync
            data.
          </div>
        )}
      </div>
    </div>
  );
}