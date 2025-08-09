import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { insertCommunicationSchema, type Client, type ProjectWithClient } from "@shared/schema";
import { z } from "zod";
import { apiRequest } from "@/lib/queryClient";
import { queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface CommunicationFormProps {
  onSuccess: () => void;
  defaultClientId?: string;
  communicationId?: string;
  initialData?: any;
}

export default function CommunicationForm({ onSuccess, defaultClientId, communicationId, initialData }: CommunicationFormProps) {
  const { toast } = useToast();
  
  const { data: clients = [] } = useQuery<Client[]>({
    queryKey: ["/api/clients"],
  });

  const { data: projects = [] } = useQuery<ProjectWithClient[]>({
    queryKey: ["/api/projects"],
  });

  const form = useForm({
    resolver: zodResolver(insertCommunicationSchema.extend({
      giftType: z.string().optional(),
      expense: z.string().optional().refine((val) => {
        if (!val || val === "") return true;
        const num = parseFloat(val);
        return !isNaN(num) && num >= 0;
      }, "Expense must be 0 or greater"),
      expectedOutcome: z.string().optional(),
      actualOutcome: z.string().optional(),
      roiNotes: z.string().optional(),
    })),
    defaultValues: initialData || {
      clientId: defaultClientId || "",
      projectId: "none",
      type: "note",
      subject: "",
      content: "",
      giftType: "",
      expense: "",
      expectedOutcome: "",
      actualOutcome: "",
      roiNotes: "",
    },
  });

  const selectedClientId = form.watch("clientId");
  const selectedType = form.watch("type");
  const isGiftInteraction = selectedType === "gift_interaction";
  
  const clientProjects = projects.filter((project: ProjectWithClient) => 
    project.clientId === selectedClientId
  );

  const createMutation = useMutation({
    mutationFn: async (data: any) => {
      const submitData = {
        ...data,
        projectId: data.projectId === "none" ? null : data.projectId,
      };
      if (communicationId) {
        return apiRequest("PATCH", `/api/communications/${communicationId}`, submitData);
      } else {
        return apiRequest("POST", "/api/communications", submitData);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/communications"] });
      toast({
        title: "Success",
        description: communicationId ? "Communication updated successfully" : "Communication logged successfully",
      });
      onSuccess();
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to log communication",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: any) => {
    createMutation.mutate(data);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField
            control={form.control}
            name="clientId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Client *</FormLabel>
                <Select onValueChange={(value) => {
                  field.onChange(value);
                  form.setValue("projectId", "none"); // Reset project when client changes
                }} value={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select client" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {clients.map((client: Client) => (
                      <SelectItem key={client.id} value={client.id}>
                        {client.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="projectId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Project (Optional)</FormLabel>
                <Select onValueChange={field.onChange} value={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select project" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="none">No specific project</SelectItem>
                    {clientProjects.map((project: ProjectWithClient) => (
                      <SelectItem key={project.id} value={project.id}>
                        {project.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField
            control={form.control}
            name="type"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Communication Type *</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="call">Phone Call</SelectItem>
                    <SelectItem value="email">Email</SelectItem>
                    <SelectItem value="meeting">Meeting</SelectItem>
                    <SelectItem value="note">Note</SelectItem>
                    <SelectItem value="gift_interaction">Gift Interaction</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="subject"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Subject *</FormLabel>
                <FormControl>
                  <Input placeholder="Brief subject line" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="content"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Content *</FormLabel>
              <FormControl>
                <Textarea 
                  placeholder={isGiftInteraction ? "Describe the gift interaction details, participants, and outcomes..." : "Detailed description of the communication..."}
                  className="min-h-[120px]"
                  {...field} 
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {isGiftInteraction && (
          <>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="giftType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Gift Type</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select gift type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="lunch">Lunch</SelectItem>
                        <SelectItem value="golf">Golf</SelectItem>
                        <SelectItem value="office_drop_off">Office Drop-off</SelectItem>
                        <SelectItem value="event">Event/Entertainment</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="expense"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Expense Amount ($)</FormLabel>
                    <FormControl>
                      <Input 
                        type="number" 
                        step="0.01" 
                        min="0"
                        placeholder="0.00" 
                        {...field}
                        className={form.formState.errors.expense ? "border-red-500 focus-visible:ring-red-500" : ""}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="expectedOutcome"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Expected Outcome</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="What do you hope to achieve from this gift interaction? (e.g., strengthen relationship, secure meeting, discuss project opportunities...)"
                      className="min-h-[80px]"
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="actualOutcome"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Actual Outcome (Optional)</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="What actually happened? Any follow-up commitments, new opportunities, or relationship changes..."
                      className="min-h-[80px]"
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="roiNotes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>ROI Analysis (Optional)</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="Your assessment of return on investment - was this worth the expense? What value did it create for the business relationship?"
                      className="min-h-[80px]"
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </>
        )}

        <div className="flex justify-end space-x-2">
          <Button
            type="submit"
            disabled={createMutation.isPending}
          >
            {createMutation.isPending 
              ? (communicationId ? "Updating..." : "Logging...") 
              : (communicationId ? "Update Communication" : "Log Communication")
            }
          </Button>
        </div>
      </form>
    </Form>
  );
}
