import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useProfile } from '../../context/ProfileContext';
import { Save, User, Mail, Phone, MapPin, Linkedin, Github, Globe, FileText, AlertCircle } from 'lucide-react';

const PersonalTab = () => {
  const { profile, updatePersonal } = useProfile();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isDirty }
  } = useForm();

  // Reset form when profile data loads
  useEffect(() => {
    if (profile?.personal) {
      reset(profile.personal);
    }
  }, [profile, reset]);

  const onSubmit = async (data) => {
    const res = await updatePersonal(data);
    if (res.success) {
      // Success state can show toast, context automatically updates
      reset(data); // reset dirty fields
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between pb-4 border-b border-dark-border/30">
        <div>
          <h3 className="text-lg font-bold text-white">Personal Information</h3>
          <p className="text-xs text-dark-muted">This information will appear at the top of your generated resumes.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Two Column Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Full Name */}
          <div className="space-y-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-dark-muted">Full Name</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-dark-muted">
                <User className="w-4 h-4" />
              </span>
              <input
                type="text"
                placeholder="John Doe"
                className={`w-full pl-10 pr-4 py-2.5 rounded-lg glass-input text-sm ${
                  errors.name ? 'border-red-500/50' : ''
                }`}
                {...register('name', { required: 'Full name is required' })}
              />
            </div>
            {errors.name && (
              <p className="text-xs text-red-400 flex items-center gap-1 mt-1">
                <AlertCircle className="w-3 h-3" />
                {errors.name.message}
              </p>
            )}
          </div>

          {/* Professional Title */}
          <div className="space-y-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-dark-muted">Professional Title</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-dark-muted">
                <FileText className="w-4 h-4" />
              </span>
              <input
                type="text"
                placeholder="Full Stack Software Engineer"
                className="w-full pl-10 pr-4 py-2.5 rounded-lg glass-input text-sm"
                {...register('title')}
              />
            </div>
          </div>

          {/* Email */}
          <div className="space-y-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-dark-muted">Email Address</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-dark-muted">
                <Mail className="w-4 h-4" />
              </span>
              <input
                type="email"
                placeholder="johndoe@example.com"
                className="w-full pl-10 pr-4 py-2.5 rounded-lg glass-input text-sm"
                {...register('email')}
              />
            </div>
          </div>

          {/* Phone */}
          <div className="space-y-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-dark-muted">Phone Number</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-dark-muted">
                <Phone className="w-4 h-4" />
              </span>
              <input
                type="text"
                placeholder="+1 (555) 019-2834"
                className="w-full pl-10 pr-4 py-2.5 rounded-lg glass-input text-sm"
                {...register('phone')}
              />
            </div>
          </div>

          {/* Location */}
          <div className="space-y-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-dark-muted">Location</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-dark-muted">
                <MapPin className="w-4 h-4" />
              </span>
              <input
                type="text"
                placeholder="San Francisco, CA"
                className="w-full pl-10 pr-4 py-2.5 rounded-lg glass-input text-sm"
                {...register('location')}
              />
            </div>
          </div>

          {/* Portfolio Website */}
          <div className="space-y-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-dark-muted">Portfolio Website</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-dark-muted">
                <Globe className="w-4 h-4" />
              </span>
              <input
                type="url"
                placeholder="https://johndoe.dev"
                className="w-full pl-10 pr-4 py-2.5 rounded-lg glass-input text-sm"
                {...register('portfolio')}
              />
            </div>
          </div>

          {/* LinkedIn Profile */}
          <div className="space-y-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-dark-muted">LinkedIn URL</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-dark-muted">
                <Linkedin className="w-4 h-4" />
              </span>
              <input
                type="url"
                placeholder="https://linkedin.com/in/johndoe"
                className="w-full pl-10 pr-4 py-2.5 rounded-lg glass-input text-sm"
                {...register('linkedin')}
              />
            </div>
          </div>

          {/* GitHub Profile */}
          <div className="space-y-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-dark-muted">GitHub URL</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-dark-muted">
                <Github className="w-4 h-4" />
              </span>
              <input
                type="url"
                placeholder="https://github.com/johndoe"
                className="w-full pl-10 pr-4 py-2.5 rounded-lg glass-input text-sm"
                {...register('github')}
              />
            </div>
          </div>
        </div>

        {/* Professional Summary */}
        <div className="space-y-2">
          <label className="text-xs font-semibold uppercase tracking-wider text-dark-muted">Professional Summary</label>
          <textarea
            rows="5"
            placeholder="A results-driven Full Stack Software Engineer with 3+ years of experience designing and deploying scalable web services..."
            className="w-full px-4 py-3 rounded-lg glass-input text-sm leading-relaxed"
            {...register('summary')}
          />
        </div>

        {/* Action Button */}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={isSubmitting || !isDirty}
            className="py-2.5 px-6 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm transition-all duration-200 shadow-lg shadow-indigo-600/25 flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? (
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            ) : (
              <Save className="w-4 h-4" />
            )}
            <span>Save Personal Details</span>
          </button>
        </div>
      </form>
    </div>
  );
};

export default PersonalTab;
