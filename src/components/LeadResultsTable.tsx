import React, { useState } from "react";
import { Download, Filter, ArrowUpDown, Check, X } from "lucide-react";
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import { Checkbox } from "./ui/checkbox";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { Input } from "./ui/input";
import { Badge } from "./ui/badge";

interface Lead {
  id: string;
  name: string;
  company: string;
  position: string;
  email: string;
  phone: string;
  platform: string;
  selected: boolean;
}

interface LeadResultsTableProps {
  data?: Lead[];
  isLoading?: boolean;
  onExport?: (format: "xlsx" | "csv", selectedLeads: Lead[]) => void;
}

const LeadResultsTable = ({
  data = defaultLeads,
  isLoading = false,
  onExport = () => {},
}: LeadResultsTableProps) => {
  const [filteredLeads, setFilteredLeads] = useState<Lead[]>(data);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortConfig, setSortConfig] = useState<{
    key: keyof Lead;
    direction: "asc" | "desc";
  } | null>(null);
  const [selectAll, setSelectAll] = useState(false);

  // Handle sorting
  const handleSort = (key: keyof Lead) => {
    let direction: "asc" | "desc" = "asc";
    if (
      sortConfig &&
      sortConfig.key === key &&
      sortConfig.direction === "asc"
    ) {
      direction = "desc";
    }
    setSortConfig({ key, direction });

    const sortedLeads = [...filteredLeads].sort((a, b) => {
      if (a[key] < b[key]) return direction === "asc" ? -1 : 1;
      if (a[key] > b[key]) return direction === "asc" ? 1 : -1;
      return 0;
    });

    setFilteredLeads(sortedLeads);
  };

  // Handle search
  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const term = e.target.value.toLowerCase();
    setSearchTerm(term);

    const filtered = data.filter(
      (lead) =>
        lead.name.toLowerCase().includes(term) ||
        lead.company.toLowerCase().includes(term) ||
        lead.position.toLowerCase().includes(term) ||
        lead.email.toLowerCase().includes(term) ||
        lead.platform.toLowerCase().includes(term),
    );

    setFilteredLeads(filtered);
  };

  // Handle select all
  const handleSelectAll = () => {
    const newSelectAll = !selectAll;
    setSelectAll(newSelectAll);

    const updatedLeads = filteredLeads.map((lead) => ({
      ...lead,
      selected: newSelectAll,
    }));

    setFilteredLeads(updatedLeads);
  };

  // Handle individual selection
  const handleSelectLead = (id: string) => {
    const updatedLeads = filteredLeads.map((lead) =>
      lead.id === id ? { ...lead, selected: !lead.selected } : lead,
    );

    setFilteredLeads(updatedLeads);
    setSelectAll(updatedLeads.every((lead) => lead.selected));
  };

  // Get selected leads
  const selectedLeads = filteredLeads.filter((lead) => lead.selected);

  return (
    <Card className="w-full bg-white p-4 shadow-sm">
      <div className="mb-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 items-center gap-2">
          <Input
            placeholder="Search leads..."
            value={searchTerm}
            onChange={handleSearch}
            className="max-w-sm"
          />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm">
                <Filter className="mr-2 h-4 w-4" />
                Filter
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem>LinkedIn</DropdownMenuItem>
              <DropdownMenuItem>Twitter</DropdownMenuItem>
              <DropdownMenuItem>Other Platforms</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <div className="flex items-center gap-2">
          <Badge variant="outline" className="px-2 py-1">
            {selectedLeads.length} selected
          </Badge>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button disabled={selectedLeads.length === 0}>
                <Download className="mr-2 h-4 w-4" />
                Export
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={() => onExport("xlsx", selectedLeads)}>
                Export to XLSX
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onExport("csv", selectedLeads)}>
                Export to CSV
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-12">
                <Checkbox
                  checked={selectAll}
                  onCheckedChange={handleSelectAll}
                  aria-label="Select all"
                />
              </TableHead>
              <TableHead
                className="cursor-pointer"
                onClick={() => handleSort("name")}
              >
                <div className="flex items-center">
                  Name
                  <ArrowUpDown className="ml-2 h-4 w-4" />
                </div>
              </TableHead>
              <TableHead
                className="cursor-pointer"
                onClick={() => handleSort("company")}
              >
                <div className="flex items-center">
                  Company
                  <ArrowUpDown className="ml-2 h-4 w-4" />
                </div>
              </TableHead>
              <TableHead
                className="cursor-pointer"
                onClick={() => handleSort("position")}
              >
                <div className="flex items-center">
                  Position
                  <ArrowUpDown className="ml-2 h-4 w-4" />
                </div>
              </TableHead>
              <TableHead
                className="cursor-pointer"
                onClick={() => handleSort("email")}
              >
                <div className="flex items-center">
                  Email
                  <ArrowUpDown className="ml-2 h-4 w-4" />
                </div>
              </TableHead>
              <TableHead
                className="cursor-pointer"
                onClick={() => handleSort("platform")}
              >
                <div className="flex items-center">
                  Source
                  <ArrowUpDown className="ml-2 h-4 w-4" />
                </div>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={6} className="h-24 text-center">
                  Loading leads...
                </TableCell>
              </TableRow>
            ) : filteredLeads.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="h-24 text-center">
                  No leads found. Try adjusting your search or filters.
                </TableCell>
              </TableRow>
            ) : (
              filteredLeads.map((lead) => (
                <TableRow key={lead.id}>
                  <TableCell>
                    <Checkbox
                      checked={lead.selected}
                      onCheckedChange={() => handleSelectLead(lead.id)}
                      aria-label={`Select ${lead.name}`}
                    />
                  </TableCell>
                  <TableCell className="font-medium">{lead.name}</TableCell>
                  <TableCell>{lead.company}</TableCell>
                  <TableCell>{lead.position}</TableCell>
                  <TableCell>{lead.email}</TableCell>
                  <TableCell>
                    <Badge
                      variant="outline"
                      className={`${lead.platform === "LinkedIn" ? "bg-blue-50 text-blue-700" : lead.platform === "Twitter" ? "bg-sky-50 text-sky-700" : "bg-gray-50 text-gray-700"}`}
                    >
                      {lead.platform}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <div className="mt-4 flex items-center justify-between text-sm text-gray-500">
        <div>
          Showing {filteredLeads.length} of {data.length} leads
        </div>
        <div>{selectedLeads.length} leads selected</div>
      </div>
    </Card>
  );
};

// Default mock data
const defaultLeads: Lead[] = [
  {
    id: "1",
    name: "John Smith",
    company: "Acme Corp",
    position: "Marketing Director",
    email: "john.smith@acmecorp.com",
    phone: "+1 (555) 123-4567",
    platform: "LinkedIn",
    selected: false,
  },
  {
    id: "2",
    name: "Sarah Johnson",
    company: "Tech Innovations",
    position: "CTO",
    email: "sarah.j@techinnovations.com",
    phone: "+1 (555) 987-6543",
    platform: "Twitter",
    selected: false,
  },
  {
    id: "3",
    name: "Michael Chen",
    company: "Global Solutions",
    position: "Sales Manager",
    email: "mchen@globalsolutions.com",
    phone: "+1 (555) 456-7890",
    platform: "LinkedIn",
    selected: false,
  },
  {
    id: "4",
    name: "Emily Rodriguez",
    company: "Creative Designs",
    position: "Art Director",
    email: "emily.r@creativedesigns.com",
    phone: "+1 (555) 234-5678",
    platform: "Instagram",
    selected: false,
  },
  {
    id: "5",
    name: "David Kim",
    company: "Finance Plus",
    position: "Investment Analyst",
    email: "dkim@financeplus.com",
    phone: "+1 (555) 876-5432",
    platform: "LinkedIn",
    selected: false,
  },
];

export default LeadResultsTable;
