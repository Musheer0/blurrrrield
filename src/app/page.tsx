import Login from "@/components/auth/login";
import { Button } from "@/components/ui/button";
import { UploadDialog } from "@/features/face/components";

const page = () => {
  return (
    <div className="grid ">
    <UploadDialog>
     <Button>Upload</Button>
    </UploadDialog>
    </div>
  );
};

export default page;
