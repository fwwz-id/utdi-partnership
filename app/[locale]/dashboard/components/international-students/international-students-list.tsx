"use client";

import { ChangeEvent } from "react";
import { EyeIcon } from "lucide-react";
import { Link } from "@/i18n/navigation";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

type Student = {
  id: string;
  name: string;
  studentId: string;
  nationality: string;
  program: string;
  status: string;
  visaStatus: string;
};

type SearchProps = {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  placeholder?: string;
};

type FilterProps = {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
};

type NationalityFilterProps = FilterProps & {
  options: string[];
};

type TableProps = {
  students: Student[];
};

export const InternationalStudentsList = {
  Search({ value, onChange, disabled, placeholder }: SearchProps) {
    const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
      onChange(event.target.value);
    };

    return (
      <Input
        value={value}
        onChange={handleChange}
        placeholder={placeholder || "Search by name, ID, or nationality"}
        disabled={disabled}
      />
    );
  },

  ProgramFilter({ value, onChange, disabled }: FilterProps) {
    return (
      <Select
        value={value}
        onValueChange={onChange}
        disabled={disabled}
      >
        <SelectTrigger className="min-w-40">
          <SelectValue placeholder="All programs" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All programs</SelectItem>
          <SelectItem value="Computer Science">Computer Science</SelectItem>
          <SelectItem value="Information Technology">
            Information Technology
          </SelectItem>
          <SelectItem value="Business Administration">
            Business Administration
          </SelectItem>
          <SelectItem value="Engineering">Engineering</SelectItem>
          <SelectItem value="Design">Design</SelectItem>
        </SelectContent>
      </Select>
    );
  },

  NationalityFilter({
    value,
    onChange,
    disabled,
    options,
  }: NationalityFilterProps) {
    return (
      <Select value={value} onValueChange={onChange} disabled={disabled}>
        <SelectTrigger className="min-w-40">
          <SelectValue placeholder="All nationalities" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All nationalities</SelectItem>
          {options.map((n) => (
            <SelectItem key={n} value={n}>
              {n}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    );
  },

  StatusFilter({ value, onChange, disabled }: FilterProps) {
    return (
      <Select
        value={value}
        onValueChange={onChange}
        disabled={disabled}
      >
        <SelectTrigger className="min-w-35">
          <SelectValue placeholder="All status" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All status</SelectItem>
          <SelectItem value="Active">Active</SelectItem>
          <SelectItem value="Inactive">Inactive</SelectItem>
        </SelectContent>
      </Select>
    );
  },

  Table({ students }: TableProps) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base md:text-lg">
            International Students
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b text-muted-foreground">
                <tr>
                  <th className="py-2 text-left">Name</th>
                  <th className="py-2 text-left">Student ID</th>
                  <th className="py-2 text-left">Nationality</th>
                  <th className="py-2 text-left">Program</th>
                  <th className="py-2 text-left">Status</th>
                  <th className="py-2 text-left">Visa</th>
                  <th className="py-2 text-left">Actions</th>
                </tr>
              </thead>
              <tbody>
                {students.map((student) => (
                  <tr
                    key={student.id}
                    className="border-b last:border-0"
                  >
                    <td className="py-2">
                      <div className="flex flex-col">
                        <span className="font-medium">{student.name}</span>
                      </div>
                    </td>
                    <td className="py-2">{student.studentId}</td>
                    <td className="py-2">{student.nationality}</td>
                    <td className="py-2">{student.program}</td>
                    <td className="py-2">
                      <Badge
                        variant="outline"
                        className={
                          student.status === "Active"
                            ? "bg-status-success text-status-success-foreground"
                            : "bg-muted text-muted-foreground"
                        }
                      >
                        {student.status}
                      </Badge>
                    </td>
                    <td className="py-2">
                      <Badge variant="secondary">{student.visaStatus}</Badge>
                    </td>
                    <td className="py-2">
                      <Button asChild variant="outline" size="sm">
                        <Link href={`/dashboard/international-students/${student.id}`}>
                          <EyeIcon className="mr-2 h-4 w-4" />
                          View
                        </Link>
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    );
  },
};

