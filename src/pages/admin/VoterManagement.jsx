
import { useState } from "react";
import AdminLayout from "../../components/AdminLayout";
import Icon from "../../components/Icon";
import { motion, AnimatePresence } from "framer-motion";

const Button = ({ children, onClick, variant = "primary", className = "", icon }) => {
  const variants = {
    primary: "bg-primary text-on-primary font-headline font-extrabold uppercase tracking-tight specular-top shadow-lg shadow-primary/10 hover:brightness-110",
    secondary: "bg-surface-container-high text-on-surface-variant font-label uppercase tracking-widest specular-top border border-white/5 hover:text-white hover:bg-surface-bright",
  };

  return (
    <button 
      onClick={onClick} 
      className={`relative flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl font-medium transition-all duration-300 group active:scale-95 ${variants[variant]} ${className}`}
    >
      {icon && <Icon name={icon} className="text-xl group-hover:rotate-12 transition-transform" />}
      {children}
    </button>
  );
};

// Sample data for table
const sampleVoters = [
  { id: "1", name: "John Doe", email: "john@evote.io", date: "2025-03-01", status: "Verified" },
  { id: "2", name: "Alice Smith", email: "alice@evote.io", date: "2025-03-02", status: "Pending" },
  { id: "3", name: "Bob Johnson", email: "bob@evote.io", date: "2025-04-01", status: "Verified" },
];

export default function VoterManagement() {
  const [voters] = useState(sampleVoters);
  const [searchQuery, setSearchQuery] = useState("");

  const filteredVoters = voters.filter((voter) =>
    voter.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    voter.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <AdminLayout title="Voter Configuration">
      <div className="flex flex-col gap-8">
        {/* Search & Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="relative w-full sm:w-96 group">
            <Icon name="search" className="absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant opacity-40 group-focus-within:text-primary transition-colors" />
            <input
              type="text"
              placeholder="Search by name or consensus identifier"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-surface-container-low border border-white/5 rounded-2xl py-3.5 pl-12 pr-4 text-sm font-body text-white specular-top focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all placeholder:text-on-surface-variant/40"
            />
          </div>
          <Button variant="primary" icon="person_add">Append Identity</Button>
        </div>

        {/* Registry Table */}
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-surface-container-low rounded-[32px] overflow-hidden border border-white/5 shadow-2xl shadow-black/40 specular-top"
        >
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-surface-container/50 text-left border-b border-white/5">
                  <th className="px-8 py-6 text-[10px] font-label uppercase tracking-[0.2em] text-on-surface-variant opacity-50">Node Identity</th>
                  <th className="px-8 py-6 text-[10px] font-label uppercase tracking-[0.2em] text-on-surface-variant opacity-50">Comms Protocol</th>
                  <th className="px-8 py-6 text-[10px] font-label uppercase tracking-[0.2em] text-on-surface-variant opacity-50">Genesis Date</th>
                  <th className="px-8 py-6 text-[10px] font-label uppercase tracking-[0.2em] text-on-surface-variant opacity-50">Status</th>
                  <th className="px-8 py-6 text-[10px] font-label uppercase tracking-[0.2em] text-on-surface-variant opacity-50 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 font-body">
                {filteredVoters.map((voter, idx) => (
                  <motion.tr 
                    key={voter.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    className="group hover:bg-white/5 transition-colors"
                  >
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-xl bg-primary text-on-primary font-black flex items-center justify-center text-sm specular-top shadow-lg">
                          {voter.name.charAt(0)}
                        </div>
                        <span className="font-headline font-bold text-lg text-white leading-tight italic">{voter.name}</span>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <span className="text-sm font-medium text-on-surface-variant group-hover:text-white transition-colors uppercase tracking-wider">{voter.email}</span>
                    </td>
                    <td className="px-8 py-6 text-on-surface-variant font-mono text-xs opacity-60">
                      {voter.date}
                    </td>
                    <td className="px-8 py-6">
                      <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full border text-[10px] font-label uppercase tracking-widest font-black shadow-inner ${
                        voter.status === 'Verified' ? 'bg-primary/10 border-primary/20 text-primary' : 'bg-amber-400/10 border-amber-400/20 text-amber-400'
                      }`}>
                        <Icon name={voter.status === 'Verified' ? 'verified' : 'pending'} className="text-xs" />
                        {voter.status}
                      </div>
                    </td>
                    <td className="px-8 py-6 text-right">
                       <div className="flex items-center justify-end gap-2">
                          <Button variant="secondary" icon="visibility" className="w-10 h-10 p-0 rounded-xl flex items-center justify-center" />
                          <Button variant="secondary" icon="edit" className="w-10 h-10 p-0 rounded-xl flex items-center justify-center" />
                       </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      </div>
    </AdminLayout>
  );
}
