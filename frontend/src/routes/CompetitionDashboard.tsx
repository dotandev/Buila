import { useState } from "react";
import { Tabs, Tooltip } from "@radix-ui/themes";
import { CompetitionList } from "../components/competition/CompetitionList";
import { InfoCircledIcon } from "@radix-ui/react-icons";
import { useCurrentAccount } from "@mysten/dapp-kit";

export function CompetitionDashboard() {
  const account = useCurrentAccount();
  const tabs = [
    {
      name: "All Competitions",
      component: () => (
        <CompetitionList
          params={{
            organizer: account?.address,
          }}
        />
      ),
      tooltip: "All competition objects.",
    },
    // {
    //   name: "Browse Locked Objects",
    //   component: () => (
    //     <LockedList
    //       params={{
    //         deleted: "false",
    //       }}
    //       enableSearch
    //     />
    //   ),
    //   tooltip: "Browse locked objects you can trade for.",
    // },
    {
      name: "My Pending Competition Requests",
      component: () => (
        <CompetitionList
          params={{
            organizer: account?.address,
          }}
        />
      ),
      tooltip: "Competitions you have requested to join.",
    },
  ];

  const [tab, setTab] = useState(tabs[0].name);

  return (
    <Tabs.Root value={tab} onValueChange={setTab}>
      <Tabs.List>
        {tabs.map((tab, index) => {
          return (
            <Tabs.Trigger
              key={index}
              value={tab.name}
              className="cursor-pointer"
            >
              {tab.name}
              <Tooltip content={tab.tooltip}>
                <InfoCircledIcon className="ml-3" />
              </Tooltip>
            </Tabs.Trigger>
          );
        })}
      </Tabs.List>
      {tabs.map((tab, index) => {
        return (
          <Tabs.Content key={index} value={tab.name}>
            {tab.component()}
          </Tabs.Content>
        );
      })}
    </Tabs.Root>
  );
}