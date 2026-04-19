"use client";

import type { InternationalStudentsFilterInput } from "./action";

type InternationalStudentCreateInput = {
  name: string;
  studentId: string;
  nationality: string;
  program: string;
  status: string;
  visaStatus: string;
};

type InternationalStudentStatusUpdateInput = {
  status: string;
  visaStatus: string;
};

type UploadInternationalStudentDocumentInput = {
  file: File;
  type: string;
  description?: string;
};

export async function fetchInternationalStudents({
  search,
  program,
  nationality,
  status,
  page = 1,
  limit = 10,
}: InternationalStudentsFilterInput) {
  const params = new URLSearchParams();

  if (search) params.set("search", search);
  if (program) params.set("program", program);
  if (nationality) params.set("nationality", nationality);
  if (status) params.set("status", status as string);
  if (page) params.set("page", page.toString());
  if (limit) params.set("limit", limit.toString());

  const res = await fetch(`/api/admin/international-students?${params.toString()}`);

  if (!res.ok) {
    throw new Error("Failed to fetch international students");
  }

  return res.json();
}

export async function fetchInternationalStudent(id: string) {
  const res = await fetch(`/api/admin/international-students/${id}`);

  if (!res.ok) {
    throw new Error("Failed to fetch international student");
  }

  return res.json();
}

export async function createInternationalStudentRecord(
  input: InternationalStudentCreateInput,
) {
  const res = await fetch("/api/admin/international-students", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(input),
  });

  const data = (await res.json()) as { student?: { id: string } ; error?: string };

  if (!res.ok) {
    throw new Error(data.error || "Failed to create international student");
  }

  return data.student;
}

export async function updateInternationalStudentRecord(
  id: string,
  input: InternationalStudentStatusUpdateInput,
) {
  const res = await fetch(`/api/admin/international-students/${id}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(input),
  });

  const data = (await res.json()) as { student?: { id: string } ; error?: string };

  if (!res.ok) {
    throw new Error(data.error || "Failed to update international student");
  }

  return data.student;
}

export async function uploadInternationalStudentDocument(
  studentId: string,
  input: UploadInternationalStudentDocumentInput,
) {
  const formData = new FormData();
  formData.set("file", input.file);
  formData.set("type", input.type);
  if (input.description) {
    formData.set("description", input.description);
  }

  const res = await fetch(`/api/admin/international-students/${studentId}/documents`, {
    method: "POST",
    body: formData,
  });

  const data = (await res.json()) as {
    document?: { id: string };
    error?: string;
  };

  if (!res.ok) {
    throw new Error(data.error || "Failed to upload international student document");
  }

  return data.document;
}

export async function getInternationalStudentDocumentDownloadUrl(
  studentId: string,
  documentId: string,
) {
  const res = await fetch(
    `/api/admin/international-students/${studentId}/documents/${documentId}/download`,
  );

  const data = (await res.json()) as { url?: string; error?: string };

  if (!res.ok || !data.url) {
    throw new Error(data.error || "Failed to generate document download URL");
  }

  return data.url;
}

