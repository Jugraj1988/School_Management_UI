import { FileUploadService } from '../../core/services/fileUploadService';

function insertSection(editor: any, html: string): void {
  editor.insertContent(html);
  addRemoveButtons(editor);
}

function addRemoveButtons(editor: any): void {
  const body = editor.getBody();

  if (!body) {
    return;
  }

  const sections = body.querySelectorAll(
    'section.school-hero, section.school-section, section.school-cta'
  );

  sections.forEach((section: HTMLElement) => {
    if (section.querySelector(':scope > .editor-remove-section')) {
      return;
    }

    const removeButton = editor.dom.create(
      'span',
      {
        class: 'editor-remove-section',
        contenteditable: 'false',
        title: 'Remove this section',
        'data-editor-control': 'remove-section'
      },
      '×'
    );

    section.appendChild(removeButton);
  });
}

export function cleanEditorContent(content: string): string {
  const wrapper = document.createElement('div');

  wrapper.innerHTML = content;

  wrapper.querySelectorAll('.editor-remove-section').forEach(button => {
    button.remove();
  });

  return wrapper.innerHTML;
}

export function createSchoolPageEditorConfig(
    fileUploadService: FileUploadService,
  openImageLibrary: (editor: any) => void
): any {
  return {
  height: 550,
  menubar: true,
  content_css: [
  '/styles.css',
  '/assets/css/editor.css'
],

  plugins: [
    'advlist',
    'autolink',
    'lists',
    'link',
    'image',
    'charmap',
    'preview',
    'anchor',
    'searchreplace',
    'visualblocks',
    'code',
    'fullscreen',
    'insertdatetime',
    'media',
    'table',
    'help',
    'wordcount'
  ],

  toolbar:
    'undo redo | blocks | bold italic underline | ' +
    'alignleft aligncenter alignright | ' +
    'bullist numlist | bullist numlist | link image schoolimagelibrary media table | ' +
    'schoolsections | removeformat | code fullscreen',

  extended_valid_elements:
    'span[class|contenteditable|title|data-editor-control]',

    images_upload_handler: (
  blobInfo: any,
  progress: (percentage: number) => void
): Promise<string> => {

  return new Promise<string>((resolve, reject) => {

    const blob = blobInfo.blob();

    const file = new File(
      [blob],
      blobInfo.filename(),
      { type: blob.type }
    );

    fileUploadService.uploadImages([file], 'SchoolPage').subscribe({

      next: (response) => {
        const uploadedImage = response.data?.[0];

        if (!uploadedImage) {
          reject('Image upload failed. No image URL returned.');
          return;
        }

        const imageUrl = fileUploadService.getImageUrl(
          uploadedImage.imageUrl
        );

        resolve(imageUrl);
      },

      error: (error) => {
        reject(
          error?.error?.message || 'Unable to upload image.'
        );
      }

    });
  });
},

  setup: (editor: any) => {

    // School Image Library button
editor.ui.registry.addButton('schoolimagelibrary', {
  icon: 'image',
  tooltip: 'Insert image from school library',
  onAction: () => {
    openImageLibrary(editor);
  }
});

    // Insert section and remove buttons
    const addSection = (html: string) => {
      insertSection(editor, html);
    };

    // Section insertion menu
    editor.ui.registry.addMenuButton('schoolsections', {
      text: 'Insert Section',

      fetch: (callback: any) => {
        callback([

          {
            type: 'menuitem',
            text: 'Hero Section',
            onAction: () => addSection(`
              <section class="school-hero">
                <h1>Welcome to Our School</h1>
                <p>Building knowledge, character and a brighter future.</p>
              </section>
            `)
          },

          {
            type: 'menuitem',
            text: 'Two Column Section',
            onAction: () => addSection(`
              <section class="school-section school-layout-2">
                <div>
                  <h2>About Our School</h2>
                  <p>Write about your school here.</p>
                </div>
                <div>
                  <h2>Our Approach</h2>
                  <p>Describe your school's approach to education.</p>
                </div>
              </section>
            `)
          },

          {
            type: 'menuitem',
            text: 'Mission and Vision',
            onAction: () => addSection(`
              <section class="school-section school-mission-vision">
                <div>
                  <h2>Our Mission</h2>
                  <p>Write your school's mission here.</p>
                </div>
                <div>
                  <h2>Our Vision</h2>
                  <p>Write your school's vision here.</p>
                </div>
                <div>
                  <h2>Our Values</h2>
                  <p>Write your school's core values here.</p>
                </div>
              </section>
            `)
          },

          {
            type: 'menuitem',
            text: 'Three Card Grid',
            onAction: () => addSection(`
              <section class="school-section">
                <h2>Why Choose Our School?</h2>
                <div class="school-card-grid">
                  <div class="school-card">
                    <h3>Quality Education</h3>
                    <p>Describe your academic approach.</p>
                  </div>
                  <div class="school-card">
                    <h3>Experienced Teachers</h3>
                    <p>Describe your teaching staff.</p>
                  </div>
                  <div class="school-card">
                    <h3>Modern Facilities</h3>
                    <p>Describe your school facilities.</p>
                  </div>
                </div>
              </section>
            `)
          },

          {
            type: 'menuitem',
            text: 'Principal Message',
            onAction: () => addSection(`
              <section class="school-section school-principal">
                <h2>Principal's Message</h2>
                <p>Write a welcome message from the principal here.</p>
                <h4>Principal Name</h4>
                <p>Principal</p>
              </section>
            `)
          },

          {
            type: 'menuitem',
            text: 'Image and Text',
            onAction: () => addSection(`
              <section class="school-section school-image-text">
                <div>
                  <img src="https://placehold.co/600x400"
                       alt="School image">
                </div>
                <div>
                  <h2>Our School Facilities</h2>
                  <p>Write about your school facilities here.</p>
                </div>
              </section>
            `)
          },

          {
            type: 'menuitem',
            text: 'Call to Action',
            onAction: () => addSection(`
              <section class="school-cta">
                <h2>Join Our School Community</h2>
                <p>Give your child the opportunity to learn and grow.</p>
                <a href="#" class="school-button">Contact Us</a>
              </section>
            `)
          },

          {
            type: 'menuitem',
            text: 'Image Gallery',
            onAction: () => addSection(`
              <section class="school-section">
                <h2>School Gallery</h2>
                <div class="school-gallery">
                  <img src="/banner.jpg" alt="Gallery image 1">
                  <img src="/banner.jpg" alt="Gallery image 2">
                  <img src="/banner.jpg" alt="Gallery image 3">
                   <img src="/banner.jpg" alt="Gallery image 1">
                  <img src="/banner.jpg" alt="Gallery image 2">
                  <img src="/banner.jpg" alt="Gallery image 3">
                </div>
              </section>
            `)
          }

        ]);
      }
    });

    // Add remove buttons when editor content is ready or replaced
   editor.on('init', () => {
  editor.getBody().classList.add('school-page-rendered');

  addRemoveButtons(editor);

  editor.getBody().addEventListener('click', (event: MouseEvent) => {
        const target = event.target as HTMLElement;

        const removeButton = target.closest('.editor-remove-section');

        if (!removeButton) {
          return;
        }

        event.preventDefault();

        const section = removeButton.closest('section');

        if (!section) {
          return;
        }

        editor.undoManager.transact(() => {
          section.remove();
        });

        editor.nodeChanged();
      });
    });

    editor.on('SetContent', () => {
      addRemoveButtons(editor);
    });
  }
};
}
