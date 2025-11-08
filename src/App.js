import React, { useState } from "react";
import { ethers } from "ethers";
import "./App.css";

import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

// ✅ Excel Export
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";

const CONTRACT_ADDRESS = "0xA2C65C02c461C80FdD483feA42D41D0db718f39C";

const ABI = [
  {
    inputs: [
      { internalType: "uint256", name: "_id", type: "uint256" },
      { internalType: "string", name: "_name", type: "string" },
      { internalType: "uint256", name: "_marks", type: "uint256" },
    ],
    name: "addRecord",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [{ internalType: "uint256", name: "_id", type: "uint256" }],
    name: "getRecord",
    outputs: [
      { internalType: "uint256", name: "", type: "uint256" },
      { internalType: "string", name: "", type: "string" },
      { internalType: "uint256", name: "", type: "uint256" },
    ],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [
      { internalType: "uint256", name: "_id", type: "uint256" },
      { internalType: "string", name: "_name", type: "string" },
      { internalType: "uint256", name: "_marks", type: "uint256" },
    ],
    name: "updateRecord",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [{ internalType: "uint256", name: "_id", type: "uint256" }],
    name: "deleteRecord",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [],
    name: "getAllStudentIds",
    outputs: [{ internalType: "uint256[]", name: "", type: "uint256[]" }],
    stateMutability: "view",
    type: "function",
  },
];

function App() {
  const [account, setAccount] = useState("");
  const [id, setId] = useState("");
  const [name, setName] = useState("");
  const [marks, setMarks] = useState("");
  const [records, setRecords] = useState([]);
  const [step, setStep] = useState(1);
  const [showRecords, setShowRecords] = useState(false);

  // ✅ Connect Wallet
  const connectWallet = async () => {
    if (window.ethereum) {
      const accounts = await window.ethereum.request({
        method: "eth_requestAccounts",
      });
      setAccount(accounts[0]);
      setStep(2);
      toast.success("✅ Wallet connected!");
    } else {
      toast.error("❌ Please install MetaMask!");
    }
  };

  // ✅ Get contract
  const getContract = async () => {
    const provider = new ethers.BrowserProvider(window.ethereum);
    const signer = await provider.getSigner();
    return new ethers.Contract(CONTRACT_ADDRESS, ABI, signer);
  };

  // ✅ Add Record
  const addRecord = async () => {
    try {
      toast.info("⏳ Adding record...");
      const contract = await getContract();
      const tx = await contract.addRecord(Number(id), name, Number(marks));
      await tx.wait();
      toast.success("✅ Record added!");
      setStep(3);
    } catch (err) {
      toast.error("❌ " + err.message);
    }
  };

  // ✅ View Record
  const viewRecord = async () => {
    try {
      const contract = await getContract();
      const record = await contract.getRecord(Number(id));

      // ✅ SHOW FULL SCREEN POPUP
      alert(`\n📌 STUDENT DETAILS\n\nID: ${record[0]}\nName: ${record[1]}\nMarks: ${record[2]}`);

      setStep(4);
    } catch (err) {
      toast.error("❌ " + err.message);
    }
  };

  // ✅ Update Record
  const updateRecord = async () => {
    try {
      toast.info("⏳ Updating...");
      const contract = await getContract();
      const tx = await contract.updateRecord(Number(id), name, Number(marks));
      await tx.wait();
      toast.success("✅ Record updated!");
      setStep(3);
    } catch (err) {
      toast.error("❌ " + err.message);
    }
  };

  // ✅ Delete Record
  const deleteRecord = async () => {
    try {
      toast.info("⏳ Deleting...");
      const contract = await getContract();
      const tx = await contract.deleteRecord(Number(id));
      await tx.wait();
      toast.success("✅ Record deleted!");
      setStep(3);
    } catch (err) {
      toast.error("❌ " + err.message);
    }
  };

  // ✅ View All Records
  const viewAllRecords = async () => {
    try {
      const contract = await getContract();
      const ids = await contract.getAllStudentIds();
      const details = [];

      for (const i of ids) {
        const r = await contract.getRecord(Number(i));
        details.push({
          id: r[0].toString(),
          name: r[1],
          marks: r[2].toString(),
        });
      }

      setRecords(details);
      setShowRecords(true);
    } catch (err) {
      toast.error("❌ Error fetching all records: " + err.message);
    }
  };

  // ✅ Export Excel
  const exportToExcel = () => {
    if (records.length === 0) {
      toast.error("No records to export!");
      return;
    }

    const worksheet = XLSX.utils.json_to_sheet(records);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Students");

    const excelBuffer = XLSX.write(workbook, {
      bookType: "xlsx",
      type: "array",
    });

    const blob = new Blob([excelBuffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
    saveAs(blob, "student_records.xlsx");
  };

  // ✅ Hide Records
  const hideRecords = () => setShowRecords(false);

  return (
    <div className="App">

      <div className="progress-container">
        {["Connect", "Manage", "View", "Done"].map((label, index) => (
          <div key={index} className={`step ${step >= index + 1 ? "active" : ""}`}>
            <div className="circle">{index + 1}</div>
            <p>{label}</p>
          </div>
        ))}
      </div>

      <div className="title">
        <img
          src="https://cdn-icons-png.flaticon.com/512/3135/3135755.png"
          alt="graduation"
          className="icon"
        />
        <h1 className="gradient-text">Blockchain Based Student Record System</h1>
      </div>

      {!account ? (
        <button className="connect-btn" onClick={connectWallet}>
          Connect Wallet
        </button>
      ) : (
        <button className="connect-btn connected">Connected ✅</button>
      )}

      <div className="form">
        <input placeholder="Student ID" value={id} onChange={(e) => setId(e.target.value)} />
        <input placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} />
        <input placeholder="Marks" value={marks} onChange={(e) => setMarks(e.target.value)} />

        <div className="btns">
          <button className="add" onClick={addRecord}>➕ Add</button>
          <button className="view" onClick={viewRecord}>🔍 View</button>
          <button className="update" onClick={updateRecord}>✏️ Update</button>
          <button className="delete" onClick={deleteRecord}>🗑 Delete</button>
          <button className="viewAll" onClick={viewAllRecords}>📄 View All</button>

          {showRecords && (
            <>
              <button className="viewAll" onClick={hideRecords}>❌ Hide Records</button>
              <button className="viewAll" onClick={exportToExcel}>📁 Export Excel</button>
            </>
          )}
        </div>

        {showRecords && records.length > 0 && (
          <div className="records">
            <h3>All Student Records</h3>
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Marks</th>
                </tr>
              </thead>
              <tbody>
                {records.map((r, i) => (
                  <tr key={i}>
                    <td>{r.id}</td>
                    <td>{r.name}</td>
                    <td>{r.marks}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ToastContainer position="top-right" autoClose={2000} />

    </div>
  );
}

export default App;

