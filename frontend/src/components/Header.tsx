import { useCreateCompetitionMutation } from "@/mutations/competition";
import { ConnectButton } from "@mysten/dapp-kit";
import { SizeIcon } from "@radix-ui/react-icons";
import { Box, Button, Container, Flex, Heading } from "@radix-ui/themes";
import { useState } from "react";
import { NavLink } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";

const menu = [
  { title: "Competitions", link: "/competitions" },
  { title: "Donations", link: "/" },
];

interface MetadataField {
  key: string;
  value: string;
  type: "text" | "number" | "date";
}

export function Header() {
  const { mutate: createCompetitionMutation, isPending } = useCreateCompetitionMutation();
  const [metadata, setMetadata] = useState<MetadataField[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [newField, setNewField] = useState<MetadataField>({ key: "", value: "", type: "text" });

  const handleAddMetadata = () => {
    setMetadata((prev) => [...prev, { ...newField }]);
    setNewField({ key: "", value: "", type: "text" }); 
  };

  const handleTypeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setNewField((prev) => ({ ...prev, type: e.target.value as "text" | "number" | "date" }));
  };

  const handleChange = (index: number, key: keyof MetadataField, value: string) => {
    setMetadata((prev) =>
      prev.map((field, i) => (i === index ? { ...field, [key]: value } : field))
    );
  };

  const handleCreateCompetition = () => {
    const metadataObj = metadata.reduce((acc, { key, value }) => ({ ...acc, [key]: value }), {});
    const metadataBytes = new TextEncoder().encode(JSON.stringify(metadataObj));

    createCompetitionMutation(
      {
        metadata: metadataBytes,
        maxParticipants: 100,
        prizeDistribution: [50, 30, 20],
      },
      {
        onSuccess: () => {
          setIsOpen(false);
          setMetadata([]); 
        },
      }
    );
  };

  return (
    <Container>
      <Flex position="sticky" px="4" py="2" justify="between" className="border-b flex flex-wrap">
        <Box>
          <Heading className="flex items-center gap-3">
            <SizeIcon width={24} height={24} />
            Buila
          </Heading>
        </Box>

        <Box className="flex gap-5 items-center">
          {menu.map((item) => (
            <NavLink
              key={item.link}
              to={item.link}
              className={({ isActive }) =>
                `cursor-pointer flex items-center gap-2 ${isActive ? "font-bold text-blue-600" : ""
                }`
              }
            >
              {item.title}
            </NavLink>
          ))}
        </Box>

        <Box>
          <Button className="cursor-pointer" disabled={isPending} onClick={() => setIsOpen(true)}>
            New Competition
          </Button>
        </Box>

        <Box className="connect-wallet-wrapper">
          <ConnectButton />
        </Box>
      </Flex>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="bg-white p-6 rounded-lg shadow-xl w-96"
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.8 }}
            >
              <h2 className="text-xl font-bold mb-4">Create Competition</h2>

              <div className="flex gap-2 mb-4">
                <input
                  type="text"
                  placeholder="Field Name"
                  value={newField.key}
                  onChange={(e) => setNewField((prev) => ({ ...prev, key: e.target.value }))}
                  className="w-1/2 p-2 border rounded"
                />
                {/* <select
                  value={newField.type}
                  onChange={(e) => setNewField((prev) => ({ ...prev, type: e.target.value as any }))}
                  className="w-1/4 p-2 border rounded"
                >
                  <option value="text">Text</option>
                  <option value="number">Number</option>
                  <option value="date">Date</option>
                </select> */}
                <select value={newField.type} onChange={handleTypeChange} className="w-1/4 p-2 border rounded">
                  <option value="text">Text</option>
                  <option value="number">Number</option>
                  <option value="date">Date</option>
                </select>

                <Button onClick={handleAddMetadata} className="w-1/4">
                  +
                </Button>
              </div>

              <div className="max-h-40 overflow-y-auto">
                <AnimatePresence>
                  {metadata.map((field, index) => (
                    <motion.div
                      key={index}
                      className="flex items-center gap-2 mb-2"
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                    >
                      <input
                        type={field.type}
                        value={field.value}
                        onChange={(e) => handleChange(index, "value", e.target.value)}
                        placeholder={field.key}
                        className="w-3/4 p-2 border rounded"
                      />
                      <button
                        className="text-red-500"
                        onClick={() => setMetadata((prev) => prev.filter((_, i) => i !== index))}
                      >
                        ✕
                      </button>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>

              {/* Action Buttons */}
              <div className="mt-4 flex justify-end gap-2">
                <Button className="bg-gray-500 text-white px-4 py-2 rounded" onClick={() => setIsOpen(false)}>
                  Close
                </Button>
                <Button
                  className="bg-green-500 text-white px-4 py-2 rounded"
                  onClick={handleCreateCompetition}
                  disabled={isPending}
                >
                  {isPending ? "Submitting..." : "Submit"}
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </Container>
  );
}
