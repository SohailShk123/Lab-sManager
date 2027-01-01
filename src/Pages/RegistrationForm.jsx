import React from 'react';
import { useRegistration } from '../hook/useRegistration';
import PatientDetailsSection from '../components/RegisFormComp/PatientDetailsSection';
import TestSelectionSection from '../components/RegisFormComp/TestSelectionSection';
import BillingSummarySection from '../components/RegisFormComp/BillingSummarySection.jsx'
import DoctorMasterModal from '../components/RegisFormComp/DoctorMasterModal';
import InvoicePreviewModal from '../components/RegisFormComp/PreviewIncoive.jsx';
import PrintInvoice from '../components/RegisFormComp/PrintInvoice.jsx';


export default function RegistrationForm() {
  const reg = useRegistration();

  const handleSave = async () => {
    const id = await reg.saveBookingToDB();
    if (id) alert(`Booking Saved! ID: #${id}`);
  };

  const handlePrint = async () => {
    if (!reg.lastBookingId) {
      const id = await reg.saveBookingToDB();
      if (!id) return;
    }
    setTimeout(() => window.print(), 200);
  };

  return (
    <>
      <div className="max-w-5xl mx-auto p-5 bg-white rounded-2xl shadow-lg border border-slate-200 space-y-4 print:hidden">
        <div className="flex items-center justify-between border-b pb-2">
          <h2 className="text-xl font-black text-slate-800">Patient Registration & Billing</h2>
          <span className="bg-blue-100 text-blue-800 text-xs font-bold px-3 py-1 rounded-full">⚡ Fast Keyboard Entry</span>
        </div>

        <PatientDetailsSection
          formData={reg.formData}
          handleInputChange={reg.handleInputChange}
          handleKeyDown={reg.handleKeyDown}
          doctorList={reg.doctorList}
          setIsDoctorModalOpen={reg.setIsDoctorModalOpen}
          nameRef={reg.nameRef}
          matchedPatients={reg.matchedPatients}
          selectFamilyMember={reg.selectFamilyMember}
          clearSelectedMember={reg.clearSelectedMember}
          openPatientHistory={reg.openPatientHistory}
        />

        <TestSelectionSection
          searchQuery={reg.searchQuery}
          setSearchQuery={reg.setSearchQuery}
          availableTests={reg.availableTests}
          selectedTests={reg.selectedTests}
          addTest={reg.addTest}
          removeTest={reg.removeTest}
          handleKeyDown={reg.handleKeyDown}
        />

        <BillingSummarySection
          formData={reg.formData}
          handleInputChange={reg.handleInputChange}
          handleKeyDown={reg.handleKeyDown}
          balance={reg.balance}
        />

        <div className="flex justify-between items-center pt-2 border-t">
          <button type="button" onClick={reg.resetForm} className="px-4 py-2 bg-slate-100 text-slate-700 rounded-lg text-xs font-bold">Clear Form</button>
          <div className="flex gap-2">
            <button type="button" onClick={() => reg.setIsPreviewOpen(true)} className="px-4 py-2 bg-indigo-50 text-indigo-700 rounded-lg text-xs font-bold">👁️ Preview</button>
            <button type="button" onClick={handleSave} className="px-5 py-2 bg-emerald-600 text-white rounded-lg text-xs font-bold shadow-md">💾 Save Record</button>
            <button type="button" onClick={handlePrint} className="px-6 py-2 bg-blue-600 text-white rounded-lg text-xs font-black shadow-md">🖨️ Print Invoice</button>
          </div>
        </div>
      </div>

      <DoctorMasterModal isOpen={reg.isDoctorModalOpen} onClose={() => reg.setIsDoctorModalOpen(false)} onDoctorSelected={() => reg.loadDoctors()} />
      <InvoicePreviewModal isOpen={reg.isPreviewOpen} onClose={() => reg.setIsPreviewOpen(false)} onPrint={handlePrint} formData={reg.formData} selectedTests={reg.selectedTests} balance={reg.balance} />
      <PrintInvoice formData={reg.formData} selectedTests={reg.selectedTests} balance={reg.balance} lastBookingId={reg.lastBookingId} />
      {reg.isHistoryModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 print:hidden">
          <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[80vh] flex flex-col overflow-hidden">
            <div className="flex justify-between items-center px-5 py-3.5 border-b bg-slate-50">
              <div>
                <h3 className="font-bold text-base text-slate-800">
                  📜 Past Reports — {reg.formData.patientName}
                </h3>
                <p className="text-xs text-slate-500">
                  Total Previous Visits: {reg.patientHistory.length}
                </p>
              </div>
              <button
                type="button"
                onClick={() => reg.setIsHistoryModalOpen(false)}
                className="text-slate-500 hover:text-black font-bold text-lg cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="p-4 overflow-y-auto space-y-2.5 flex-1">
              {reg.patientHistory.length === 0 ? (
                <p className="text-center text-slate-500 text-sm py-8">
                  No previous reports found.
                </p>
              ) : (
                reg.patientHistory.map((item) => {
                  let testsList = [];
                  try {
                    testsList = Array.isArray(item.tests)
                      ? item.tests
                      : JSON.parse(item.tests || '[]');
                  } catch {
                    testsList = [];
                  }

                  return (
                    <div
                      key={item.id}
                      className="p-3 border rounded-lg flex items-center justify-between hover:bg-slate-50"
                    >
                      <div>
                        <p className="font-bold text-sm text-slate-800">
                          Booking #{item.id} —{' '}
                          <span className="text-blue-700">{item.bookingDate}</span>
                        </p>
                        <p className="text-xs text-slate-600 mt-0.5">
                          Doctor: {item.doctor || 'SELF'} • Tests:{' '}
                          {testsList.length > 0 ? testsList.join(', ') : 'N/A'}
                        </p>
                      </div>
                      <span className="text-xs font-bold px-2.5 py-1 rounded bg-slate-100 text-slate-700 shrink-0">
                        ₹{item.totalAmount || 0}
                      </span>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}