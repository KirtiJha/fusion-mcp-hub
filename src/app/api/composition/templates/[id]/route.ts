import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { getWorkflowTemplatesCollection } from "@/lib/db/mongodb";
import { ObjectId } from "mongodb";

// GET - Fetch a specific template by ID from MongoDB
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Validate ObjectId format
    if (!ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, error: "Invalid template ID format" },
        { status: 400 }
      );
    }

    // Get from MongoDB
    const collection = await getWorkflowTemplatesCollection();
    const template = await collection.findOne({ _id: new ObjectId(id) });

    if (!template) {
      return NextResponse.json(
        {
          success: false,
          error: "Template not found",
        },
        { status: 404 }
      );
    }

    const { _id, ...rest } = template;
    return NextResponse.json({
      success: true,
      data: {
        ...rest,
        id: _id.toString(),
      },
    });
  } catch (error) {
    console.error("Error fetching template:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Failed to fetch template",
      },
      { status: 500 }
    );
  }
}

// PATCH - Update a custom template
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: "Authentication required" },
        { status: 401 }
      );
    }

    const { id } = await params;
    const body = await request.json();

    // Validate ObjectId
    if (!ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, error: "Invalid template ID" },
        { status: 400 }
      );
    }

    const collection = await getWorkflowTemplatesCollection();

    // Check if template exists and user is the creator
    const existingTemplate = await collection.findOne({
      _id: new ObjectId(id),
      createdBy: session.user.id,
    });

    if (!existingTemplate) {
      return NextResponse.json(
        {
          success: false,
          error: "Template not found or you don't have permission to edit it",
        },
        { status: 404 }
      );
    }

    // Update the template
    const updateData = {
      ...body,
      updatedAt: new Date(),
    };

    // Remove fields that shouldn't be updated
    delete updateData._id;
    delete updateData.id;
    delete updateData.createdAt;
    delete updateData.createdBy;
    delete updateData.createdByName;
    delete updateData.createdByEmail;

    await collection.updateOne({ _id: new ObjectId(id) }, { $set: updateData });

    // Fetch updated template
    const updatedTemplate = await collection.findOne({ _id: new ObjectId(id) });

    return NextResponse.json({
      success: true,
      data: {
        ...updatedTemplate,
        id: updatedTemplate?._id.toString(),
      },
      message: "Template updated successfully",
    });
  } catch (error) {
    console.error("Error updating template:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Failed to update template",
      },
      { status: 500 }
    );
  }
}

// DELETE - Delete a custom template
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json(
        { success: false, error: "Authentication required" },
        { status: 401 }
      );
    }

    const { id } = await params;

    // Validate ObjectId
    if (!ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, error: "Invalid template ID" },
        { status: 400 }
      );
    }

    const collection = await getWorkflowTemplatesCollection();

    // Check if template exists and user is the creator
    const existingTemplate = await collection.findOne({
      _id: new ObjectId(id),
      createdBy: session.user.id,
    });

    if (!existingTemplate) {
      return NextResponse.json(
        {
          success: false,
          error: "Template not found or you don't have permission to delete it",
        },
        { status: 404 }
      );
    }

    // Delete the template
    await collection.deleteOne({ _id: new ObjectId(id) });

    return NextResponse.json({
      success: true,
      message: "Template deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting template:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Failed to delete template",
      },
      { status: 500 }
    );
  }
}
