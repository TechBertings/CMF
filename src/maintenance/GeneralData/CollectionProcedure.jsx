import GeneralDataUtils from '../../components/utils/GeneralDataUtils';

const CollectionProcedure = () => {
  const config = {
    tableName: 'CollectionProcedure',
    title: 'CollectionProcedure',
    singularTitle: '',
    codePrefix: 'CPRO',
    codeField: 'CollectionProcedureCode',
    nameField: 'CollectionProcedure',
    placeholder: 'Enter CollectionProcedure'
  };

  return <GeneralDataUtils config={config} />;
};

export default CollectionProcedure;