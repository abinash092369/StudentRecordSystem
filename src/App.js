import React, { useState } from "react";
import { ethers } from "ethers";
import "./App.css";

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

  // ✅ Connect Wallet
  const connectWallet = async () => {
    if (window.ethereum) {
      const accounts = await window.ethereum.request({
        method: "eth_requestAccounts",
      });
      setAccount(accounts[0]);
      setStep(2);
    } else {
      alert("Please install MetaMask!");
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
      const contract = await getContract();
      const tx = await contract.addRecord(Number(id), name, Number(marks));
      await tx.wait();
      alert("✅ Record added!");
      setStep(3);
    } catch (err) {
      alert("❌ Error: " + err.message);
    }
  };

  // ✅ View Record
  const viewRecord = async () => {
    try {
      const contract = await getContract();
      const record = await contract.getRecord(Number(id));
      alert(`🎓 ID: ${record[0]} | Name: ${record[1]} | Marks: ${record[2]}`);
      setStep(4);
    } catch (err) {
      alert("❌ Error: " + err.message);
    }
  };

  // ✅ Update Record
  const updateRecord = async () => {
    try {
      const contract = await getContract();
      const tx = await contract.updateRecord(Number(id), name, Number(marks));
      await tx.wait();
      alert("✅ Record updated!");
      setStep(3);
    } catch (err) {
      alert("❌ Error: " + err.message);
    }
  };

  // ✅ Delete Record
  const deleteRecord = async () => {
    try {
      const contract = await getContract();
      const tx = await contract.deleteRecord(Number(id));
      await tx.wait();
      alert("🗑️ Record deleted!");
      setStep(3);
    } catch (err) {
      alert("❌ Error: " + err.message);
    }
  };

  // ✅ View All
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
      setStep(4);
    } catch (err) {
      alert("❌ Error fetching all records: " + err.message);
    }
  };

  return (
    <div className="App">
      {/* 🌈 Step Progress Bar */}
      <div className="progress-container">
        {["Connect", "Manage", "View", "Done"].map((label, index) => (
          <div
            key={index}
            className={`step ${step >= index + 1 ? "active" : ""}`}
          >
            <div className="circle">{index + 1}</div>
            <p>{label}</p>
          </div>
        ))}
      </div>

      {/* 🌟 Header */}
      <div className="title">
        <img
          src="https://cdn-icons-png.flaticon.com/512/3135/3135755.png"
          alt="graduation"
          className="icon"
        />
        <h1 className="gradient-text">
          Blockchain Based Student Record System
        </h1>
      </div>

      {/* 🦊 Wallet */}
      {!account ? (
        <button className="connect-btn" onClick={connectWallet}>
          Connect Wallet
        </button>
      ) : (
        <button className="connect-btn connected">Connected ✅</button>
      )}

      {/* 🧾 Form */}
      <div className="form">
        <input
          placeholder="Student ID"
          value={id}
          onChange={(e) => setId(e.target.value)}
        />
        <input
          placeholder="Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <input
          placeholder="Marks"
          value={marks}
          onChange={(e) => setMarks(e.target.value)}
        />

        <div className="btns">
          <button onClick={addRecord}>Add</button>
          <button onClick={viewRecord}>View</button>
          <button onClick={updateRecord}>Update</button>
          <button onClick={deleteRecord}>Delete</button>
          <button onClick={viewAllRecords}>View All</button>
        </div>

        {/* 📋 Display All Records */}
        {records.length > 0 && (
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
    </div>
  );
}

export default App;
